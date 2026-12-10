"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUmkm } from "@/lib/auth";
import { supabaseSesi } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ipKlien, batasiDb } from "@/lib/ratelimit";
import { isKuotaGagal, METODE_LUNAS, nextAman } from "@/lib/po";
import { validasiAlamatUmkm } from "@/lib/validasi";
import { UUID_RE } from "@/lib/format";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const teks = (v, n) => String(v || "").trim().slice(0, n);

// US-51: daftar akun UMKM — validasi di server, batas laju (K-09)
export async function daftarUmkm(_p, fd) {
  const cekAlamat = validasiAlamatUmkm(fd.get("alamat"), fd.get("maps_url"));
  const v = {
    nama_umkm: teks(fd.get("nama_umkm"), 80),
    nama_pemilik: teks(fd.get("nama_pemilik"), 80),
    kontak: teks(fd.get("kontak"), 20),
    email: teks(fd.get("email"), 120).toLowerCase(),
    alamat: cekAlamat.values.alamat,
    maps_url: cekAlamat.values.maps_url,
  };
  const password = String(fd.get("password") || "");
  const errors = { ...cekAlamat.errors };
  if (v.nama_umkm.length < 2) errors.nama_umkm = "Nama UMKM minimal 2 karakter.";
  if (v.nama_pemilik.length < 2) errors.nama_pemilik = "Nama pemilik minimal 2 karakter.";
  const hp = v.kontak.replace(/\D/g, "");
  if (hp.length < 9 || hp.length > 15) errors.kontak = "Nomor WhatsApp/HP tidak valid (9–15 digit).";
  if (!EMAIL.test(v.email)) errors.email = "Email tidak valid.";
  if (password.length < 8 || password.length > 72) errors.password = "Password 8–72 karakter.";
  if (fd.get("website")) return { values: v, errors: { _form: "Pendaftaran ditolak." } }; // honeypot
  if (Object.keys(errors).length) return { values: v, errors };
  if (!(await batasiDb(`daftar:${await ipKlien()}`, 5, 10 * 60_000))) {
    return { values: v, errors: { _form: "Terlalu banyak percobaan daftar. Coba lagi nanti." } };
  }

  const db = supabaseAdmin();
  const { data, error } = await db.auth.admin.createUser({ email: v.email, password, email_confirm: true });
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
  let { error: e2 } = await db.from("umkm_akun").insert({
    id: data.user.id,
    nama_umkm: v.nama_umkm,
    nama_pemilik: v.nama_pemilik,
    kontak: hp,
    email: v.email,
    alamat: v.alamat,
    maps_url: v.maps_url,
    terverifikasi: false,
    aktif: true,
  });
  if (e2 && e2.code === "42703") {
    ({ error: e2 } = await db.from("umkm_akun").insert({
      id: data.user.id,
      nama_umkm: v.nama_umkm,
      nama_pemilik: v.nama_pemilik,
      kontak: hp,
      email: v.email,
      alamat: v.alamat,
      maps_url: v.maps_url,
    }));
  }
  if (e2) {
    await db.auth.admin.deleteUser(data.user.id);
    return { values: v, errors: { _form: "Gagal menyimpan data UMKM." } };
  }

  const s = await supabaseSesi("umkm");
  await s.auth.signInWithPassword({ email: v.email, password });
  redirect(nextAman(fd.get("next")));
}

export async function masukUmkm(_p, fd) {
  const email = teks(fd.get("email"), 120).toLowerCase(), password = String(fd.get("password") || "");
  if (!email || !password) return { error: "Email dan password wajib diisi.", email };
  if (!(await batasiDb(`loginumkm:${await ipKlien()}`, 10, 10 * 60_000))) {
    return { error: "Terlalu banyak percobaan login. Coba lagi nanti.", email };
  }
  const s = await supabaseSesi("umkm");
  const { data, error } = await s.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email atau password salah.", email };
  const role = data.user.app_metadata?.role;
  if (role === "admin" || role === "supplier") {
    await s.auth.signOut();
    return { error: "Akun ini bukan akun UMKM. Silakan masuk lewat portal peran masing-masing.", email };
  }
  let { data: akun, error: errAkun } = await supabaseAdmin()
    .from("umkm_akun")
    .select("id, aktif")
    .eq("id", data.user.id)
    .maybeSingle();
  if (errAkun && errAkun.code === "42703") {
    ({ data: akun } = await supabaseAdmin().from("umkm_akun").select("id").eq("id", data.user.id).maybeSingle());
  }
  if (!akun) { await s.auth.signOut(); return { error: "Akun ini bukan akun UMKM.", email }; }
  if (akun.aktif === false) {
    await s.auth.signOut();
    return { error: "Akun UMKM Anda sedang dinonaktifkan oleh admin.", email };
  }
  redirect(nextAman(fd.get("next")));
}

export async function keluarUmkm() {
  const s = await supabaseSesi("umkm");
  await s.auth.signOut();
  redirect("/umkm/login");
}

// Perbarui alamat usaha & tag Google Maps milik UMKM yang sedang login
export async function simpanAlamatUmkm(_p, fd) {
  const { akun } = await requireUmkm("/umkm");
  const cek = validasiAlamatUmkm(fd.get("alamat"), fd.get("maps_url"));
  if (!cek.ok) return { values: cek.values, errors: cek.errors };

  // SOP pengiriman: alamat dikunci sementara bila ada pesanan aktif yang sedang dikirim
  const { data: dikirim, error: errKirim } = await supabaseAdmin()
    .from("pesanan_po")
    .select("id")
    .eq("umkm_id", akun.id)
    .eq("status_dp", "sukses")
    .eq("status_kirim", "dikirim")
    .limit(1);

  if (!errKirim && (dikirim ?? []).length > 0) {
    return {
      values: cek.values,
      errors: {
        _form: "SOP Pengiriman: Alamat dikunci sementara karena ada pesanan berstatus Dikirim. Alamat dapat diubah kembali setelah barang diterima.",
      },
    };
  }

  if (!(await batasiDb(`alamat:${akun.id}`, 15, 10 * 60_000))) {
    return { values: cek.values, errors: { _form: "Terlalu banyak percobaan. Coba lagi nanti." } };
  }

  const { error } = await supabaseAdmin()
    .from("umkm_akun")
    .update({ alamat: cek.values.alamat, maps_url: cek.values.maps_url })
    .eq("id", akun.id);

  if (error) {
    return {
      values: cek.values,
      errors: {
        _form: error.code === "42703"
          ? "Kolom alamat belum tersedia di database. Jalankan supabase/06-alamat-umkm.sql."
          : "Gagal menyimpan alamat. Coba lagi.",
      },
    };
  }

  revalidatePath("/umkm");
  return { sukses: "Alamat dan tag Google Maps berhasil disimpan.", values: cek.values };
}

// Verifikasi hasil scan QR/barcode surat jalan sebelum membuka simulasi pembayaran COD
export async function verifikasiBarcodePesanan(expectedOrderId, rawScan) {
  const { akun } = await requireUmkm("/umkm");
  if (!UUID_RE.test(String(expectedOrderId || ""))) {
    return { cocok: false, error: "ID pesanan tidak valid." };
  }
  const teksScan = String(rawScan || "").trim();
  if (!teksScan) {
    return { cocok: false, error: "Barcode atau kode konfirmasi kosong." };
  }

  if (!(await batasiDb(`scan:${akun.id}`, 30, 10 * 60_000))) {
    return { cocok: false, error: "Terlalu banyak percobaan scan. Coba lagi nanti." };
  }

  let scannedOrderId = null;
  let scannedKode = teksScan.toUpperCase();

  // Jika hasil scan berbentuk URL QR Surat Jalan (/umkm/konfirmasi/<id>?kode=...)
  if (/^https?:\/\//i.test(teksScan) || teksScan.startsWith("/")) {
    try {
      const u = new URL(teksScan, "https://kulakno.local");
      const m = u.pathname.match(/\/umkm\/konfirmasi\/([0-9a-f-]{36})/i);
      if (!m) {
        return { cocok: false, error: "QR Code bukan format Surat Jalan Kulakno yang valid." };
      }
      scannedOrderId = m[1];
      scannedKode = String(u.searchParams.get("kode") || "").trim().toUpperCase();
    } catch {
      return { cocok: false, error: "Format QR Code tidak dikenali." };
    }
  }

  const db = supabaseAdmin();

  if (scannedOrderId && scannedOrderId !== expectedOrderId) {
    const { data: lain } = await db
      .from("pesanan_po")
      .select("umkm_id")
      .eq("id", scannedOrderId)
      .maybeSingle();
    if (lain && lain.umkm_id !== akun.id) {
      return {
        cocok: false,
        error: `Barcode ini milik akun UMKM lain, tidak cocok dengan akun ${akun.nama_umkm}.`,
      };
    }
    return {
      cocok: false,
      error: "Barcode ini milik pesanan lain, bukan pesanan yang sedang Anda konfirmasi.",
    };
  }

  const { data: pesanan, error: errBaca } = await db
    .from("pesanan_po")
    .select("*")
    .eq("id", expectedOrderId)
    .maybeSingle();

  if (errBaca || !pesanan) {
    return { cocok: false, error: "Pesanan tidak ditemukan." };
  }
  if (pesanan.umkm_id !== akun.id) {
    return {
      cocok: false,
      error: `Pesanan ini bukan milik akun UMKM Anda (${akun.nama_umkm}).`,
    };
  }
  if (pesanan.status_dp !== "sukses") {
    return { cocok: false, error: "Pesanan belum berstatus DP sukses." };
  }
  if (pesanan.cod_lunas || pesanan.status_kirim === "diterima") {
    return { cocok: false, error: "Pesanan ini sudah selesai diterima dan dilunasi." };
  }
  if (pesanan.status_kirim !== "dikirim") {
    return { cocok: false, error: "Pesanan belum berstatus Dikirim oleh koordinator." };
  }

  if (pesanan.produk_id) {
    const { data: prod } = await db
      .from("produk")
      .select("batas_po, sisa_slot")
      .eq("id", pesanan.produk_id)
      .maybeSingle();
    if (isKuotaGagal(prod, pesanan.status_dp)) {
      return { cocok: false, error: "PO gagal memenuhi kuota; pesanan masuk alur refund DP." };
    }
  }

  const kodeAsli = String(pesanan.kode_konfirmasi || "").trim().toUpperCase();
  if (!kodeAsli) {
    return {
      cocok: false,
      error: "Barcode Surat Jalan belum diterbitkan oleh koordinator.",
    };
  }
  if (!scannedKode || scannedKode !== kodeAsli) {
    return {
      cocok: false,
      error: "Kode barcode tidak cocok dengan Surat Jalan pesanan ini. Tidak dapat masuk ke simulasi pembayaran.",
    };
  }

  return { cocok: true, kode: kodeAsli };
}

// Konfirmasi terima barang & simulasi pelunasan COD lewat barcode / kode surat jalan
export async function lunasiDanTerimaPesanan(_p, fd) {
  const { akun } = await requireUmkm("/umkm");
  const id = String(fd.get("id") || "");
  const kode = String(fd.get("kode") || "").trim().toUpperCase();
  const metode = String(fd.get("metode") || "");
  if (!UUID_RE.test(id)) return { error: "ID pesanan tidak valid." };
  if (!kode) return { error: "Kode konfirmasi / barcode surat jalan wajib diisi." };
  if (!METODE_LUNAS.some((m) => m.id === metode)) return { error: "Pilih metode pelunasan COD." };

  if (!(await batasiDb(`lunas:${akun.id}`, 20, 10 * 60_000))) {
    return { error: "Terlalu banyak percobaan. Coba lagi nanti." };
  }

  const db = supabaseAdmin();
  const { data: pesanan, error: errBaca } = await db
    .from("pesanan_po")
    .select("*")
    .eq("id", id)
    .eq("umkm_id", akun.id)
    .maybeSingle();

  if (errBaca || !pesanan) return { error: "Pesanan tidak ditemukan di akun UMKM Anda." };
  if (pesanan.status_dp !== "sukses") return { error: "Pesanan belum berstatus DP sukses." };
  if (pesanan.cod_lunas || pesanan.status_kirim === "diterima") {
    redirect(`/umkm/konfirmasi/${id}?selesai=1`);
  }
  if (pesanan.status_kirim !== "dikirim") {
    return { error: "Pelunasan hanya bisa dilakukan saat pesanan berstatus Dikirim oleh koordinator." };
  }

  if (pesanan.produk_id) {
    const { data: prod } = await db
      .from("produk")
      .select("batas_po, sisa_slot")
      .eq("id", pesanan.produk_id)
      .maybeSingle();
    if (isKuotaGagal(prod, pesanan.status_dp)) {
      return { error: "PO gagal memenuhi kuota. Pesanan ini masuk alur refund DP, bukan pelunasan COD." };
    }
  }

  const kodeAsli = String(pesanan.kode_konfirmasi || "").trim().toUpperCase();
  if (!kodeAsli) {
    return { error: "Kode barcode surat jalan belum diterbitkan. Minta koordinator mencetak Surat Jalan terlebih dahulu." };
  }
  if (kode !== kodeAsli) {
    return { error: "Kode barcode / konfirmasi tidak cocok dengan Surat Jalan pesanan ini." };
  }

  const sekarang = new Date().toISOString();
  const { data: updated, error } = await db
    .from("pesanan_po")
    .update({
      status_kirim: "diterima",
      diterima_at: sekarang,
      cod_lunas: true,
      cod_lunas_at: sekarang,
      metode_lunas: metode,
    })
    .eq("id", id)
    .eq("umkm_id", akun.id)
    .eq("status_kirim", "dikirim")
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      error: error.code === "42703"
        ? "Kolom pelunasan belum tersedia di database. Jalankan SQL tahap 07, 08, dan 10."
        : "Gagal memproses konfirmasi & pelunasan. Coba lagi.",
    };
  }
  if (!updated) return { error: "Status pesanan sudah berubah. Muat ulang halaman." };

  revalidatePath("/umkm");
  revalidatePath(`/umkm/bill/${id}`);
  revalidatePath(`/umkm/konfirmasi/${id}`);
  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${id}/surat-jalan`);
  redirect(`/umkm/konfirmasi/${id}?selesai=1`);
}
