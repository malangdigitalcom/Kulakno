"use server";
import { createHash, timingSafeEqual } from "crypto";
import { revalidatePath } from "next/cache";
import { requireSupplier } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { batasiDb } from "@/lib/ratelimit";

function cocokToken(input, expected) {
  if (!input || !expected) return false;
  const h1 = createHash("sha256").update(String(input).trim().toUpperCase()).digest();
  const h2 = createHash("sha256").update(String(expected).trim().toUpperCase()).digest();
  return timingSafeEqual(h1, h2);
}

export async function konfirmasiBayarPoSupplier(_prev, fd) {
  const { akun } = await requireSupplier("/supplier/pembayaran");
  if (!(await batasiDb(`sup-po-token:${akun.id}`, 15, 10 * 60_000))) {
    return { error: "Terlalu banyak percobaan token. Tunggu beberapa menit." };
  }

  const id = String(fd.get("id") || "");
  const tokenInput = String(fd.get("token") || "").trim().toUpperCase();

  if (!UUID_RE.test(id)) return { error: "PO tidak valid." };
  if (!/^SUP-[A-F0-9]{6}$/.test(tokenInput)) {
    return { error: "Format token harus SUP-XXXXXX dari Admin." };
  }

  const db = supabaseAdmin();
  const { data: row, error } = await db
    .from("po_supplier")
    .select("id, supplier_id, status, token_konfirmasi")
    .eq("id", id)
    .eq("supplier_id", akun.id)
    .maybeSingle();

  if (error || !row) return { error: "Tagihan PO tidak ditemukan." };
  if (row.status === "selesai") return { error: "PO ini sudah selesai dikonfirmasi." };
  if (row.status !== "dibayar" || !row.token_konfirmasi) {
    return { error: "PO belum berstatus dibayar oleh Admin." };
  }

  if (!cocokToken(tokenInput, row.token_konfirmasi)) {
    return { error: "Token tidak cocok. Periksa kembali token dari Admin Kulakno." };
  }

  const { data: updated, error: updErr } = await db
    .from("po_supplier")
    .update({
      status: "selesai",
      selesai_at: new Date().toISOString(),
      token_konfirmasi: null,
    })
    .eq("id", id)
    .eq("supplier_id", akun.id)
    .eq("status", "dibayar")
    .select("id")
    .maybeSingle();

  if (updErr || !updated) {
    return { error: "Gagal memproses konfirmasi. Coba muat ulang halaman." };
  }

  revalidatePath("/supplier/pembayaran");
  revalidatePath("/admin/po-supplier");
  return { sukses: true };
}
