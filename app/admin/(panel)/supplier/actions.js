"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { UUID_RE } from "@/lib/format";
import { catatLog } from "@/lib/log";

const AKSI_VALID = new Set(["verifikasi", "batal_verifikasi", "nonaktif", "aktif"]);

export async function ubahStatusSupplier(_prev, fd) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  const aksi = String(fd.get("aksi") || "");

  if (!UUID_RE.test(id) || !AKSI_VALID.has(aksi)) {
    return { error: "Permintaan status supplier tidak valid." };
  }

  const db = supabaseAdmin();
  const { data: sup, error: supErr } = await db
    .from("supplier_akun")
    .select("id, nama_supplier")
    .eq("id", id)
    .maybeSingle();

  if (supErr) {
    return { error: "Tabel supplier belum tersedia. Jalankan skrip SQL 12 terlebih dahulu." };
  }
  if (!sup) {
    return { error: "Akun supplier tidak ditemukan." };
  }

  let updatePayload = {};
  if (aksi === "verifikasi") updatePayload = { terverifikasi: true, aktif: true };
  else if (aksi === "batal_verifikasi") updatePayload = { terverifikasi: false };
  else if (aksi === "nonaktif") updatePayload = { aktif: false };
  else if (aksi === "aktif") updatePayload = { aktif: true };

  const { error } = await db.from("supplier_akun").update(updatePayload).eq("id", id);
  if (error) {
    return { error: "Gagal memperbarui status supplier." };
  }

  if (aksi === "batal_verifikasi" || aksi === "nonaktif") {
    await db.from("produk").update({ aktif: false }).eq("supplier_id", id);
  }

  await catatLog(db, admin, `supplier ${aksi}`, sup.nama_supplier);
  revalidatePath("/admin/supplier");
  revalidatePath("/admin");
  revalidatePath("/supplier");
  revalidatePath("/");
  revalidatePath("/katalog");
  return { sukses: true };
}
