"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { buatKodeKonfirmasi, isKuotaGagal, STATUS_KIRIM_ADMIN } from "@/lib/po";
import { catatLog } from "@/lib/log";

async function cekPesananUntukKirim(db, id) {
  const { data: pesanan } = await db
    .from("pesanan_po")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!pesanan) return { error: "Pesanan tidak ditemukan." };
  if (pesanan.status_dp !== "sukses") {
    return { error: "Hanya pesanan dengan DP sukses yang dapat diproses." };
  }
  if (pesanan.produk_id) {
    const { data: prod } = await db
      .from("produk")
      .select("batas_po, sisa_slot")
      .eq("id", pesanan.produk_id)
      .maybeSingle();
    if (isKuotaGagal(prod, pesanan.status_dp)) {
      return {
        error: "SOP Anti-Fraud: PO gagal memenuhi kuota sampai batas waktu. Pesanan ini harus diproses refund DP, bukan dikirim.",
      };
    }
  }
  return { pesanan };
}

export async function ubahStatusKirim(_prev, formData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status_kirim") || "");
  if (!UUID_RE.test(id)) return { error: "ID pesanan tidak valid." };
  if (!STATUS_KIRIM_ADMIN.includes(status)) {
    return {
      error: "SOP Pengiriman: Status selesai/diterima hanya terupdate otomatis setelah barcode surat jalan dikonfirmasi & dilunasi oleh UMKM.",
    };
  }

  const db = supabaseAdmin();
  const cek = await cekPesananUntukKirim(db, id);
  if (cek.error) return { error: cek.error };

  const p = cek.pesanan;
  if (p.status_kirim === "dikirim" || p.status_kirim === "diterima" || p.cod_lunas) {
    return {
      error: "Pesanan yang sudah berstatus Dikirim atau Selesai tidak dapat diubah lagi oleh admin. Menunggu scan barcode & pelunasan dari UMKM.",
    };
  }

  const kode = status === "dikirim" ? (p.kode_konfirmasi || buatKodeKonfirmasi()) : (p.kode_konfirmasi ?? null);
  const payload = status === "dikirim"
    ? { status_kirim: status, kode_konfirmasi: kode }
    : { status_kirim: status };

  let { error } = await db.from("pesanan_po").update(payload).eq("id", id);

  if (error && error.code === "42703" && status === "dikirim") {
    return {
      error: "Kolom kode_konfirmasi belum tersedia. Jalankan supabase/10-kode-konfirmasi-lunas.sql di Supabase.",
    };
  }

  if (error) {
    return {
      error: error.code === "42703"
        ? "Kolom status_kirim belum ada. Jalankan supabase/07-status-kirim.sql di Supabase."
        : "Gagal memperbarui status pengiriman.",
    };
  }

  await catatLog(
    db,
    admin,
    status === "dikirim" ? "kirim po" : "ubah status kirim",
    status === "dikirim"
      ? `${p.kode_invoice}: menunggu konfirmasi & pelunasan UMKM`
      : `${p.kode_invoice}: ${status}`
  );
  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${id}/surat-jalan`);
  revalidatePath("/umkm");
  return { sukses: true, status, kode };
}

export async function konfirmasiRefund(_prev, formData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const catatan = String(formData.get("catatan") || "").trim().slice(0, 200);
  if (!UUID_RE.test(id)) return { error: "ID pesanan tidak valid." };

  const db = supabaseAdmin();
  const { data: pesanan } = await db
    .from("pesanan_po")
    .select("id, kode_invoice, produk_id, status_dp")
    .eq("id", id)
    .maybeSingle();

  if (!pesanan) return { error: "Pesanan tidak ditemukan." };
  if (pesanan.status_dp !== "sukses") {
    return { error: "Hanya pesanan dengan DP sukses yang dapat diproses refund." };
  }

  const { data: prod } = pesanan.produk_id
    ? await db.from("produk").select("batas_po, sisa_slot").eq("id", pesanan.produk_id).maybeSingle()
    : { data: null };

  if (!isKuotaGagal(prod, pesanan.status_dp)) {
    return { error: "Pesanan ini tidak berstatus kuota gagal / belum melewati batas waktu PO." };
  }

  const sekarang = new Date().toISOString();
  const { error } = await db
    .from("pesanan_po")
    .update({
      refund_lunas: true,
      refund_at: sekarang,
      refund_catatan: catatan,
    })
    .eq("id", id);

  if (error) {
    return {
      error: error.code === "42703"
        ? "Kolom refund belum tersedia. Jalankan supabase/09-refund-dokumen.sql di Supabase."
        : "Gagal mencatat refund DP.",
    };
  }

  await catatLog(db, admin, "refund dp", `${pesanan.kode_invoice}${catatan ? ` (${catatan})` : ""}`);
  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${id}/refund`);
  revalidatePath("/umkm");
  revalidatePath(`/umkm/refund/${id}`);
  return { lunas: true, catatan };
}
