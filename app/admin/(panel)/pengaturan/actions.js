"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { normalisasiWa } from "@/lib/pengaturan";
import { catatLog } from "@/lib/log";

export async function simpanPengaturan(_p, fd) {
  const admin = await requireAdmin();
  const v = { nama: String(fd.get("nama") || "").trim().slice(0, 60), wa: String(fd.get("wa") || "").trim(), jam_buka: String(fd.get("jam_buka") || "").trim().slice(0, 120), alamat: String(fd.get("alamat") || "").trim().slice(0, 250) };
  const errors = {};
  if (!v.nama) errors.nama = "Nama wajib diisi.";
  const wa = normalisasiWa(v.wa);
  if (!wa) errors.wa = "Nomor WhatsApp tidak valid (10–15 digit, mis. 081234567890).";
  if (!v.jam_buka) errors.jam_buka = "Jam buka wajib diisi.";
  if (!v.alamat) errors.alamat = "Alamat wajib diisi.";
  if (Object.keys(errors).length) return { errors, values: v };
  const db = supabaseAdmin();
  const { error } = await db.from("pengaturan").upsert({ id: 1, ...v, wa });
  if (error) return { errors: { nama: "Gagal menyimpan." }, values: v };
  await catatLog(db, admin, "ubah pengaturan", v.nama);
  revalidatePath("/", "layout");
  return { sukses: "Pengaturan tersimpan.", values: { ...v, wa } };
}
