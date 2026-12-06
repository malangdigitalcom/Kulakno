"use server";
import { redirect } from "next/navigation";
import { supabaseSesi } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ipKlien, batasi } from "@/lib/ratelimit";
import { nextAman } from "@/lib/po";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const teks = (v, n) => String(v || "").trim().slice(0, n);

// US-51: daftar akun UMKM — validasi di server, batas laju (K-09)
export async function daftarUmkm(_p, fd) {
  const v = { nama_umkm: teks(fd.get("nama_umkm"), 80), nama_pemilik: teks(fd.get("nama_pemilik"), 80), kontak: teks(fd.get("kontak"), 20), email: teks(fd.get("email"), 120).toLowerCase() };
  const password = String(fd.get("password") || "");
  const errors = {};
  if (v.nama_umkm.length < 2) errors.nama_umkm = "Nama UMKM minimal 2 karakter.";
  if (v.nama_pemilik.length < 2) errors.nama_pemilik = "Nama pemilik minimal 2 karakter.";
  const hp = v.kontak.replace(/\D/g, "");
  if (hp.length < 9 || hp.length > 15) errors.kontak = "Nomor WhatsApp/HP tidak valid (9–15 digit).";
  if (!EMAIL.test(v.email)) errors.email = "Email tidak valid.";
  if (password.length < 8 || password.length > 72) errors.password = "Password 8–72 karakter.";
  if (fd.get("website")) return { values: v, errors: { _form: "Pendaftaran ditolak." } }; // honeypot
  if (Object.keys(errors).length) return { values: v, errors };
  if (!batasi(`daftar:${await ipKlien()}`, 5, 10 * 60_000)) return { values: v, errors: { _form: "Terlalu banyak percobaan daftar. Coba lagi nanti." } };

  const db = supabaseAdmin();
  const { data, error } = await db.auth.admin.createUser({ email: v.email, password, email_confirm: true });
  if (error) return { values: v, errors: { email: /already|registered|exists/i.test(error.message) ? "Email sudah terdaftar. Silakan login." : "Gagal mendaftar. Coba lagi beberapa saat." } };
  const { error: e2 } = await db.from("umkm_akun").insert({ id: data.user.id, nama_umkm: v.nama_umkm, nama_pemilik: v.nama_pemilik, kontak: hp, email: v.email });
  if (e2) { await db.auth.admin.deleteUser(data.user.id); return { values: v, errors: { _form: "Gagal menyimpan data UMKM." } }; }

  const s = await supabaseSesi("umkm");
  await s.auth.signInWithPassword({ email: v.email, password });
  redirect(nextAman(fd.get("next")));
}

export async function masukUmkm(_p, fd) {
  const email = teks(fd.get("email"), 120).toLowerCase(), password = String(fd.get("password") || "");
  if (!email || !password) return { error: "Email dan password wajib diisi.", email };
  if (!batasi(`loginumkm:${await ipKlien()}`, 10, 10 * 60_000)) return { error: "Terlalu banyak percobaan login. Coba lagi nanti.", email };
  const s = await supabaseSesi("umkm");
  const { data, error } = await s.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email atau password salah.", email };
  const { data: akun } = await supabaseAdmin().from("umkm_akun").select("id").eq("id", data.user.id).maybeSingle();
  if (!akun) { await s.auth.signOut(); return { error: "Akun ini bukan akun UMKM. Admin masuk lewat /admin/login.", email }; }
  redirect(nextAman(fd.get("next")));
}

export async function keluarUmkm() {
  const s = await supabaseSesi("umkm");
  await s.auth.signOut();
  redirect("/umkm/login");
}
