"use server";
import { redirect } from "next/navigation";
import { supabaseSesi } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ipKlien, batasiDb } from "@/lib/ratelimit";
import { nextAman } from "@/lib/po";
import { validasiAlamatUmkm } from "@/lib/validasi";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const teks = (v, n) => String(v || "").trim().slice(0, n);

export async function daftarSupplier(_p, fd) {
  const cekAlamat = validasiAlamatUmkm(fd.get("alamat"), fd.get("maps_url"));
  const v = {
    nama_supplier: teks(fd.get("nama_supplier"), 80),
    nama_pic: teks(fd.get("nama_pic"), 80),
    kontak: teks(fd.get("kontak"), 20),
    email: teks(fd.get("email"), 120).toLowerCase(),
    alamat: cekAlamat.values.alamat,
    maps_url: cekAlamat.values.maps_url,
  };
  const password = String(fd.get("password") || "");
  const errors = { ...cekAlamat.errors };

  if (v.nama_supplier.length < 2) errors.nama_supplier = "Nama usaha supplier minimal 2 karakter.";
  if (v.nama_pic.length < 2) errors.nama_pic = "Nama penanggung jawab minimal 2 karakter.";
  const hp = v.kontak.replace(/\D/g, "");
  if (hp.length < 9 || hp.length > 15) errors.kontak = "Nomor WhatsApp/HP tidak valid (9–15 digit).";
  if (!EMAIL.test(v.email)) errors.email = "Email tidak valid.";
  if (password.length < 8 || password.length > 72) errors.password = "Password 8–72 karakter.";
  if (fd.get("website")) return { values: v, errors: { _form: "Pendaftaran ditolak." } }; // honeypot
  if (Object.keys(errors).length) return { values: v, errors };

  if (!(await batasiDb(`daftarsupplier:${await ipKlien()}`, 5, 10 * 60_000))) {
    return { values: v, errors: { _form: "Terlalu banyak percobaan daftar. Coba lagi nanti." } };
  }

  const db = supabaseAdmin();
  const { data, error } = await db.auth.admin.createUser({
    email: v.email,
    password,
    email_confirm: true,
    app_metadata: { role: "supplier" },
  });

  if (error) {
    return {
      values: v,
      errors: {
        email: /already|registered|exists/i.test(error.message)
          ? "Email sudah terdaftar. Silakan login."
          : "Gagal mendaftar. Coba lagi beberapa saat.",
      },
    };
  }

  const { error: e2 } = await db.from("supplier_akun").insert({
    id: data.user.id,
    nama_supplier: v.nama_supplier,
    nama_pic: v.nama_pic,
    kontak: hp,
    email: v.email,
    alamat: v.alamat,
    maps_url: v.maps_url,
    terverifikasi: false,
    aktif: true,
  });

  if (e2) {
    await db.auth.admin.deleteUser(data.user.id);
    return {
      values: v,
      errors: {
        _form: e2.code === "42P01"
          ? "Tabel supplier belum tersedia di database. Jalankan supabase/12-role-supplier.sql."
          : "Gagal menyimpan data supplier.",
      },
    };
  }

  const s = await supabaseSesi("supplier");
  await s.auth.signInWithPassword({ email: v.email, password });
  redirect(nextAman(fd.get("next"), "/supplier"));
}

export async function masukSupplier(_p, fd) {
  const email = teks(fd.get("email"), 120).toLowerCase();
  const password = String(fd.get("password") || "");
  if (!email || !password) return { error: "Email dan password wajib diisi.", email };

  if (!(await batasiDb(`loginsupplier:${await ipKlien()}`, 10, 10 * 60_000))) {
    return { error: "Terlalu banyak percobaan login. Coba lagi nanti.", email };
  }

  const s = await supabaseSesi("supplier");
  const { data, error } = await s.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email atau password salah.", email };

  if (data.user.app_metadata?.role !== "supplier") {
    await s.auth.signOut();
    return { error: "Akun ini bukan akun supplier.", email };
  }

  const { data: akun } = await supabaseAdmin()
    .from("supplier_akun")
    .select("id, aktif")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!akun) {
    await s.auth.signOut();
    return { error: "Data akun supplier tidak ditemukan.", email };
  }
  if (akun.aktif === false) {
    await s.auth.signOut();
    return { error: "Akun supplier Anda sedang dinonaktifkan oleh admin.", email };
  }

  redirect(nextAman(fd.get("next"), "/supplier"));
}

export async function keluarSupplier() {
  const s = await supabaseSesi("supplier");
  await s.auth.signOut();
  redirect("/supplier/login");
}
