"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { catatLog } from "@/lib/log";

const AKSI_VALID = new Set(["verifikasi", "batal_verifikasi", "nonaktif", "aktif"]);

export async function ubahStatusUmkm(_prev, fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  const aksi = String(fd.get("aksi") || "");

  if (!UUID_RE.test(id) || !AKSI_VALID.has(aksi)) {
    return { error: "Permintaan status UMKM tidak valid." };
  }

  const db = supabaseAdmin();
  const { data: umkm } = await db
    .from("umkm_akun")
    .select("id, nama_umkm")
    .eq("id", id)
    .maybeSingle();

  if (!umkm) {
    return { error: "Akun UMKM tidak ditemukan." };
  }

  let updatePayload = {};
  if (aksi === "verifikasi") updatePayload = { terverifikasi: true, aktif: true };
  else if (aksi === "batal_verifikasi") updatePayload = { terverifikasi: false };
  else if (aksi === "nonaktif") updatePayload = { aktif: false };
  else if (aksi === "aktif") updatePayload = { aktif: true };

  const { error } = await db.from("umkm_akun").update(updatePayload).eq("id", id);
  if (error) {
    if (error.code === "42703") {
      return { error: "Kolom verifikasi UMKM belum tersedia. Jalankan skrip SQL 12 terlebih dahulu." };
    }
    return { error: "Gagal memperbarui status UMKM." };
  }

  await catatLog(db, admin, `umkm ${aksi}`, umkm.nama_umkm);
  revalidatePath("/admin/umkm");
  revalidatePath("/admin");
  revalidatePath("/umkm");
  return { sukses: true };
}
