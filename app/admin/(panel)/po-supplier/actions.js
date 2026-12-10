"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { isKuotaGagal, kodePoSupplier, METODE_SUPPLIER } from "@/lib/po";
import { batasiDb } from "@/lib/ratelimit";
import { catatLog } from "@/lib/log";

export async function buatDanBayarPoSupplier(_prev, fd) {
  const admin = await requireAdmin();
  if (!(await batasiDb(`admin-po-sup:${admin.id}`, 30, 10 * 60_000))) {
    return { error: "Terlalu banyak percobaan. Tunggu beberapa menit." };
  }

  const produkId = String(fd.get("produk_id") || "");
  const metode = String(fd.get("metode") || "");

  if (!UUID_RE.test(produkId)) return { error: "Produk tidak valid." };
  if (!METODE_SUPPLIER.some((m) => m.id === metode)) {
    return { error: "Pilih metode pembayaran yang valid." };
  }

  const db = supabaseAdmin();
  const { data: prod } = await db
    .from("produk")
    .select("id, nama, supplier_id, batas_po, sisa_slot, slot_total")
    .eq("id", produkId)
    .maybeSingle();

  if (!prod) return { error: "Produk tidak ditemukan." };
  if (!prod.supplier_id) {
    return { error: "Produk belum ditautkan ke akun supplier." };
  }
  if (Number(prod.sisa_slot) > 0) {
    return {
      error: `Slot belum terpenuhi (sisa ${prod.sisa_slot}/${prod.slot_total}). Pembayaran ke supplier dilakukan sekaligus setelah semua slot penuh.`,
    };
  }
  if (isKuotaGagal(prod, "sukses")) {
    return { error: "PO gagal memenuhi kuota sampai batas waktu. Proses refund DP ke UMKM, bukan bayar supplier." };
  }

  const { data: sup } = await db
    .from("supplier_akun")
    .select("id, nama_supplier")
    .eq("id", prod.supplier_id)
    .maybeSingle();
  if (!sup) return { error: "Akun supplier tidak ditemukan." };

  const { data: pesananEligible, error: pErr } = await db
    .from("pesanan_po")
    .select("id, jumlah, total")
    .eq("produk_id", produkId)
    .eq("status_dp", "sukses")
    .is("po_supplier_id", null);

  if (pErr) {
    return {
      error: pErr.code === "42703"
        ? "Skrip SQL 13-po-supplier.sql belum dijalankan di Supabase."
        : "Gagal membaca pesanan PO produk.",
    };
  }

  const list = pesananEligible ?? [];
  if (list.length === 0) {
    return { error: "Semua pesanan DP sukses untuk produk ini sudah dibayarkan ke supplier." };
  }

  const totalSlot = list.reduce((s, r) => s + Number(r.jumlah || 0), 0);
  const nominalPo = list.reduce((s, r) => s + Number(r.total || 0), 0);
  if (totalSlot <= 0) return { error: "Jumlah slot tidak valid." };

  const nowIso = new Date().toISOString();
  const kodePo = kodePoSupplier();

  const { data: created, error: insErr } = await db
    .from("po_supplier")
    .insert({
      kode_po: kodePo,
      supplier_id: prod.supplier_id,
      produk_id: prod.id,
      nama_produk: prod.nama,
      total_slot: totalSlot,
      nominal_po: nominalPo,
      metode_bayar: metode,
      status: "selesai",
      token_konfirmasi: null,
      dibayar_at: nowIso,
      selesai_at: nowIso,
      catatan: "",
    })
    .select("id")
    .single();

  if (insErr || !created) {
    return {
      error: insErr?.code === "42P01"
        ? "Tabel po_supplier belum ada. Jalankan supabase/13-po-supplier.sql di Supabase."
        : "Gagal menyimpan pembayaran PO supplier.",
    };
  }

  const eligibleIds = list.map((x) => x.id);
  const { data: updatedRows, error: updErr } = await db
    .from("pesanan_po")
    .update({ po_supplier_id: created.id })
    .in("id", eligibleIds)
    .is("po_supplier_id", null)
    .select("id");

  if (updErr || !updatedRows || updatedRows.length === 0) {
    await db.from("po_supplier").delete().eq("id", created.id);
    return { error: "Pesanan sudah dibayar permintaan lain. Muat ulang halaman." };
  }

  await catatLog(db, admin, "bayar po supplier", `${kodePo} · ${sup.nama_supplier} (${totalSlot} slot)`);
  revalidatePath("/admin/po-supplier");
  revalidatePath("/admin");
  revalidatePath("/supplier/pembayaran");
  revalidatePath("/supplier/pesanan");
  return { sukses: true, kodePo };
}

export async function tautkanSupplierProduk(_prev, fd) {
  const admin = await requireAdmin();
  const produkId = String(fd.get("produk_id") || "");
  const supplierId = String(fd.get("supplier_id") || "");
  if (!UUID_RE.test(produkId) || !UUID_RE.test(supplierId)) {
    return { error: "Pilih akun supplier yang valid." };
  }

  const db = supabaseAdmin();
  const [{ data: prod }, { data: sup }] = await Promise.all([
    db.from("produk").select("id, nama").eq("id", produkId).maybeSingle(),
    db.from("supplier_akun").select("id, nama_supplier").eq("id", supplierId).maybeSingle(),
  ]);
  if (!prod || !sup) return { error: "Produk atau supplier tidak ditemukan." };

  const { error } = await db
    .from("produk")
    .update({ supplier_id: sup.id, supplier: sup.nama_supplier })
    .eq("id", prod.id);
  if (error) return { error: "Gagal menautkan supplier." };

  await catatLog(db, admin, "tautkan supplier", `${prod.nama} -> ${sup.nama_supplier}`);
  revalidatePath("/admin/po-supplier");
  revalidatePath("/supplier");
  return { sukses: true };
}
