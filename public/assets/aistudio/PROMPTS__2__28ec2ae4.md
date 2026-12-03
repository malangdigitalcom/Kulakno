# PROMPTS — Kulakno

Kumpulan prompt siap pakai untuk membangun Kulakno bersama AI Agent, ditambah log prompt untuk dilaporkan ke mentor.
Salin satu prompt per sesi, jalankan, uji, baru lanjut ke prompt berikutnya.

## Persiapan manual (dilakukan sendiri, bukan oleh agen)

1. Buat proyek Supabase. Jalankan `docs/schema.sql` di SQL Editor.
2. Di Supabase Auth: matikan **Allow new users to sign up**, lalu buat **satu** akun admin secara manual dengan password sementara.
3. Salin `.env.example` menjadi `.env.local`, isi `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, dan `AI_API_KEY`.
4. Pastikan `.env.local` ada di `.gitignore`.
5. Pasang variabel yang sama di Vercel (Project Settings, Environment Variables).
6. Semua perintah Git dijalankan sendiri, bukan oleh agen.

## Cara menghemat token

- Satu prompt = satu story atau satu kelompok kecil story yang berdekatan.
- Mulai percakapan baru untuk tiap tahap. Agen cukup membaca `AGENTS.md` dan story yang disebut.
- Sebutkan nomor story dan nama file. Jangan menempel ulang isi dokumen.
- Setelah tiap tahap lulus uji, baru lanjut. Jangan menumpuk banyak tahap dalam satu prompt.

## Kerangka prompt

```
Baca AGENTS.md dan docs/rancangan-teknis.md.
Kerjakan [US-xx dan US-yy] dari docs/user-stories.md.
Ubah hanya file yang dibutuhkan. Jangan memasang paket baru dan jangan menjalankan perintah Git.
Setelah selesai, sebutkan file yang diubah, cara mengetesnya, dan hasil tiap kriteria penerimaan (KP).
Jika ada data yang belum jelas, tulis "belum dikonfirmasi" dan tanyakan, jangan menebak.
```

---

## Tahap 0 — Orientasi (tanpa menulis kode)

**P-00**
```
Baca AGENTS.md, docs/PRD.md, docs/user-stories.md, docs/rancangan-teknis.md, docs/schema.sql, dan DESIGN.md.
Jangan menulis kode dulu. Jawab singkat:
1. Ringkas tujuan aplikasi dalam 3 kalimat.
2. Sebutkan 5 aturan keamanan yang paling penting menurut AGENTS.md.
3. Sebutkan hal yang belum jelas atau saling bertentangan antar dokumen.
```
Uji: jawaban menyebut `catatan_supplier` privat, Supabase hanya di server, dan dua peran saja.

## Tahap 1 — Fondasi (Epic 0)

**P-01** (US-01, US-04)
```
Baca AGENTS.md dan docs/rancangan-teknis.md.
Kerjakan US-01 dan US-04 dari docs/user-stories.md.
Buat lib/supabase/publik.js (klien anon tanpa sesi) dan lib/supabase/admin.js (klien dengan cookie sesi memakai @supabase/ssr), keduanya hanya untuk server.
Pastikan semua variabel lingkungan tanpa awalan NEXT_PUBLIC_.
Terapkan token warna dan font dari DESIGN.md di app/globals.css dan app/layout.js.
```
Uji: `npm run dev` jalan tanpa galat, dan tidak ada `"use client"` yang mengimpor Supabase.

**P-02** (US-02, US-03)
```
Baca AGENTS.md dan docs/schema.sql.
Kerjakan US-02 dan US-03: sambungkan halaman ke tabel produk lewat lib/supabase/publik.js dengan daftar kolom eksplisit (tanpa select("*"), tanpa catatan_supplier).
Buat fungsi dasar di lib/hitung.js: hariIni, sisaKuota, statusPo, formatRupiah.
Jangan mengubah docs/schema.sql.
```
Uji: buka tab Network, tidak ada `catatan_supplier` di respons mana pun.

## Tahap 2 — Auth admin (Epic 4)

**P-03** (US-24, US-25, US-26)
```
Baca AGENTS.md dan docs/rancangan-teknis.md bagian "Login dan proteksi admin".
Kerjakan US-24, US-25, US-26: halaman /admin/login, proxy.js untuk melindungi /admin/*, lib/auth.js dengan wajibAdmin() memakai auth.getUser(), serta logout.
Pesan login gagal harus umum. Jangan menulis email atau password di kode.
```
Uji: buka `/admin` tanpa login (harus dialihkan), login, logout, lalu tekan tombol Kembali (tidak boleh membuka admin).

**P-04** (US-27, US-28, US-29, US-30)
```
Baca AGENTS.md.
Kerjakan US-27 sampai US-30: halaman /admin/password, aksi gantiPassword (verifikasi password lama, password baru minimal 12 karakter berisi huruf dan angka), paksa ganti password sementara setelah login pertama, dan penanganan sesi habis.
Pastikan tidak ada halaman atau endpoint registrasi.
```
Uji: ganti password dengan password lemah (ditolak), dengan benar (berhasil), lalu login ulang.

## Tahap 3 — Kelola produk (Epic 5)

**P-05** (US-31, US-36, US-37, US-38)
```
Baca AGENTS.md dan DESIGN.md.
Kerjakan US-31, US-36, US-37, US-38: dashboard /admin dengan daftar produk (kartu di HP, tabel di desktop), kolom privat catatan_supplier bertanda "Privat", saklar status_aktif, dan lib/validasi.js (validasiProduk) dengan semua aturan US-36.
Semua aksi memanggil wajibAdmin() di baris pertama.
```
Uji: kosongkan nama, isi harga negatif, isi harga eceran lebih kecil dari grosir (semua ditolak dengan pesan jelas).

**P-06** (US-32, US-33, US-34)
```
Baca AGENTS.md dan DESIGN.md.
Kerjakan US-32, US-33, US-34: form tambah, ubah, dan hapus produk (dengan dialog konfirmasi yang menyebut nama produk), kode produk disarankan otomatis dan harus unik.
Panggil revalidatePath("/") setelah perubahan.
```
Uji: tambah produk, lihat di katalog publik, ubah, lalu hapus.

**P-07** (US-35)
```
Baca AGENTS.md.
Kerjakan US-35: unggah foto ke bucket produk-foto lewat Server Action, validasi tipe (JPEG, PNG, WebP) dan ukuran (maks 2 MB) di server, tampilkan pratinjau, hapus foto lama saat diganti atau produk dihapus.
```
Uji: unggah PDF atau file besar (ditolak), unggah JPEG kecil (berhasil dan tampil di katalog).

## Tahap 4 — Katalog dan detail (Epic 1 dan 2)

**P-08** (US-05, US-06, US-12)
```
Baca AGENTS.md, DESIGN.md, dan docs/rancangan-teknis.md bagian "Katalog publik".
Kerjakan US-05, US-06, US-12: halaman katalog dengan KartuProduk, BarKuota, badge status PO, serta loading.js, error.js, dan pesan kosong.
Ganti data contoh dengan data dari database, lalu hapus CatatanBelumAktif dari halaman ini.
```
Uji: kartu menampilkan harga, harga eceran dicoret, bar kuota `x / y porsi`, dan tanggal tutup. Tidak ada nama supplier.

**P-09** (US-07, US-08, US-09, US-10, US-11)
```
Baca AGENTS.md dan docs/rancangan-teknis.md.
Kerjakan US-07 sampai US-11: pencarian (jeda 300 ms), filter kategori dan status PO, tombol reset, dan paginasi 8 sampai 12 produk, semua tercermin di parameter URL (q, kategori, status, page).
Filter dan paginasi dilakukan di server memakai fungsi di lib/hitung.js.
```
Uji: gabungkan pencarian dan filter, pindah halaman (filter tidak hilang), tekan reset.

**P-10** (US-13, US-14, US-18)
```
Baca AGENTS.md dan DESIGN.md.
Kerjakan US-13, US-14, US-18: halaman /produk/[id] (ingat: await params), 404 ramah untuk ID tidak valid atau produk nonaktif, tombol kembali yang menjaga filter sebelumnya.
```
Uji: buka `/produk/9999` (404 ramah), buka produk valid.

**P-11** (US-15, US-16, US-17)
```
Baca AGENTS.md dan DESIGN.md.
Kerjakan US-15, US-16, US-17: komponen klien KalkulatorPesan dengan tombol (-) dan (+) 48 px, batas 1 sampai sisa kuota, total patungan, dan estimasi hemat (hanya jika ada harga eceran).
Komponen hanya menerima props polos dan tidak mengakses Supabase. Letakkan hitungHemat dan hitungTotal di lib/hitung.js.
```
Uji: angka tidak bisa melebihi sisa kuota, total dan hemat benar untuk 3 contoh angka.

## Tahap 5 — Pemesanan WhatsApp (Epic 3)

**P-12** (US-19 sampai US-23)
```
Baca AGENTS.md dan docs/rancangan-teknis.md bagian "Detail dan pesan WhatsApp".
Kerjakan US-19 sampai US-23: buatPesanWa dan buatTautanWa di lib/hitung.js (kode, nama, satuan, jumlah, total, satu per baris, encodeURIComponent), nomor dari lib/toko.js, dan tombol nonaktif "Kuota Penuh / PO Ditutup" saat penuh atau ditutup.
Jika nomor masih "belum dikonfirmasi", tampilkan keterangan, bukan galat.
```
Uji: klik tombol, cek isi pesan, pastikan tidak ada nama supplier. Ubah kuota jadi penuh dan cek tombol nonaktif.

## Tahap 6 — Kuota dan PO (Epic 6)

**P-13** (US-39, US-40, US-41, US-42, US-43)
```
Baca AGENTS.md dan docs/rancangan-teknis.md bagian "Kuota dan status PO".
Kerjakan US-39 sampai US-43: KontrolKuota (+1, -1, input angka) dengan aksi ubahKuota yang menghitung ulang di server dan menolak nilai di luar 0 sampai kuota_target, saklar po_dibuka, penutupan otomatis setelah batas_po (zona Asia/Jakarta), dan ringkasan dashboard.
Panggil revalidatePath untuk "/" dan "/produk/[id]".
```
Uji: ubah kuota di admin dan cek katalog publik langsung berubah. Kirim nilai negatif (ditolak).

## Tahap 7 — Deskripsi AI (Epic 7)

**P-14** (US-44, US-45)
```
Baca AGENTS.md.
Kerjakan US-44 dan US-45: tombol "Buat Deskripsi dengan AI" di form produk, aksi server buatDeskripsiAI di lib/ai.js dengan batas waktu sekitar 15 detik.
Masukan ke AI hanya nama, kategori, dan satuan. catatan_supplier TIDAK BOLEH dikirim.
Instruksi ke AI: netral, tanpa merek atau pemasok, tanpa klaim yang tidak diberikan. Jika gagal, tampilkan pesan ramah dan biarkan admin mengetik manual.
```
Uji: hasil tidak menyebut merek, bisa disunting, dan saat kunci AI dikosongkan muncul pesan ramah.

## Tahap 8 — PWA dan HP (Epic 8)

**P-15** (US-46, US-47)
```
Baca AGENTS.md dan DESIGN.md bagian Identitas.
Kerjakan US-46 dan US-47: app/manifest.js (nama Kulakno, warna tema, ikon 192 dan 512), public/sw.js (navigasi jaringan dulu, cadangan halaman /offline, hanya aset statis yang di-cache), RegistrasiSW di layout, dan halaman /offline.
Jangan meng-cache data harga atau kuota.
```
Uji: di Chrome Android muncul opsi "Tambahkan ke layar utama". Matikan koneksi, halaman offline tampil.

**P-16** (US-48, US-49)
```
Baca AGENTS.md dan DESIGN.md.
Kerjakan US-48 dan US-49: periksa semua halaman di lebar 360 px (tanpa gulir horizontal, tombol minimal 44 px), dan pastikan setiap halaman data punya skeleton, status kosong, dan pesan gagal dengan tombol muat ulang.
Perbaiki hanya yang kurang. Laporkan halaman mana yang diubah.
```
Uji: buka di HP sungguhan atau mode perangkat di browser, lebar 360 px.

## Tahap 9 — Rilis (Epic 9)

**P-17** (US-50)
```
Baca AGENTS.md dan docs/user-stories.md bagian US-50.
Lakukan pemeriksaan akhir tanpa menambah fitur: telusuri 13 poin keamanan di tabel pemetaan user-stories.md dan nyatakan lulus atau tidak untuk tiap poin beserta file buktinya.
Cari juga pemakaian select("*"), awalan NEXT_PUBLIC_, kunci yang tertulis di kode, dan "use client" yang mengimpor Supabase.
Laporkan temuan, jangan memperbaiki apa pun tanpa saya setujui.
```
Uji: ikuti daftar uji pembeli, detail, WhatsApp, dan admin di US-50, lalu deploy di Vercel.

---

## Log prompt (isi setelah tiap sesi)

| No | Tanggal | Prompt | Story | Hasil uji (lulus/gagal) | Catatan atau perbaikan |
|---|---|---|---|---|---|
| 1 |  | P-00 | Orientasi |  |  |
| 2 |  | P-01 | US-01, 04 |  |  |
| 3 |  | P-02 | US-02, 03 |  |  |
| 4 |  | P-03 | US-24, 25, 26 |  |  |
| 5 |  | P-04 | US-27 sampai 30 |  |  |
| 6 |  | P-05 | US-31, 36, 37, 38 |  |  |
| 7 |  | P-06 | US-32, 33, 34 |  |  |
| 8 |  | P-07 | US-35 |  |  |
| 9 |  | P-08 | US-05, 06, 12 |  |  |
| 10 |  | P-09 | US-07 sampai 11 |  |  |
| 11 |  | P-10 | US-13, 14, 18 |  |  |
| 12 |  | P-11 | US-15, 16, 17 |  |  |
| 13 |  | P-12 | US-19 sampai 23 |  |  |
| 14 |  | P-13 | US-39 sampai 43 |  |  |
| 15 |  | P-14 | US-44, 45 |  |  |
| 16 |  | P-15 | US-46, 47 |  |  |
| 17 |  | P-16 | US-48, 49 |  |  |
| 18 |  | P-17 | US-50 |  |  |

Catat juga prompt tambahan yang Anda tulis sendiri (perbaikan, pertanyaan lanjutan) di baris baru, lengkap dengan hasilnya.
