# Jurnal Prompt

Catat prompt penting selama membangun aplikasi: apa yang kamu minta, hasilnya, dan perbaikan yang dilakukan. Beri tanda **[SENDIRI]** untuk prompt yang kamu tulis sendiri (bukan dari lembar kerja).

Status Hasil diambil dari checklist Kulakno-US-K-checklist (bukti di Vercel dan DevTools). Setiap prompt diawali perintah membaca AGENTS.md dan user story terkait, ringkas, dan bisa disalin satu per satu ke Agent. Tolak perintah Git dari Agent dan jalankan `node scripts/cek-keamanan.mjs`, `npm run lint`, `npm run build` setelah tiap perubahan.

## US-01 Katalog dari database

**Prompt:**

```text
Baca AGENTS.md dan docs/user-stories.md bagian US-01. Ambil daftar produk dari tabel "produk" Supabase di sisi server (lib/supabase). Tampilkan dengan kartu produk yang ada; kalau gagal tampilkan pesan error, kalau kosong tampilkan "Belum ada produk". Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Hasil:** Beranda dan /katalog di kulakno.vercel.app menampilkan 4 item dari tabel produk. Ubah nama produk di Supabase, tampilan ikut berubah.

**Perbaikan:** Error `supabaseUrl is required` karena nama env di kode berbeda dengan di Vercel. Nama env disamakan di lib/supabase/*.js dan proxy.js.

## US-02 Detail produk

**Prompt:**

```text
Baca AGENTS.md dan docs/user-stories.md bagian US-02. Di app/produk/[id]/page.jsx ambil satu produk dari Supabase berdasarkan id (server). Kalau tidak ada, panggil notFound(). Jangan ubah tampilan. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Hasil:** /produk/<id> menampilkan nama, harga, supplier, DP, deskripsi. ID ngawur menampilkan halaman tidak ditemukan.

**Perbaikan:** —

## US-03 Pesan via WhatsApp

**Prompt:**

```text
Baca AGENTS.md dan docs/user-stories.md bagian US-03. Buat tombol menuju wa.me ke nomor di lib/toko.js dengan pesan otomatis (nama, harga, jumlah slot, estimasi total), di-encode dengan encodeURIComponent, buka di tab baru. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Hasil:** Tombol berisi wa.me dengan pesan otomatis; sudah dicoba di HP lewat link Vercel.

**Perbaikan:** —

## US-04 Login admin

**Prompt:**

```text
Baca AGENTS.md dan docs/user-stories.md bagian US-04. Buat login admin dengan Supabase Auth (@supabase/ssr, cookie) lewat Server Action di app/admin/actions.js. Berhasil ke /admin, gagal tampilkan pesan jelas. Tombol Keluar mengakhiri sesi. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Hasil:** Login berhasil di Vercel; password salah menampilkan "Email atau password salah"; Keluar kembali ke /admin/login.

**Perbaikan:** —

## US-05 Ganti password

**Prompt:**

```text
Baca AGENTS.md dan docs/user-stories.md bagian US-05. Buat Server Action ganti password untuk admin yang login. Validasi di server: minimal 8 karakter dan sama dengan konfirmasi. Tampilkan pesan berhasil atau error. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Hasil:** Password diganti di lokal dan Vercel; login dengan password lama gagal, password baru berhasil.

**Perbaikan:** —

## US-06 Proteksi halaman admin

**Prompt:**

```text
Baca AGENTS.md dan docs/user-stories.md bagian US-06. Buat proxy.js (Next.js 16, bukan middleware): semua /admin kecuali /admin/login wajib login, cek role admin. Setiap Server Action yang mengubah data juga cek sesi di server. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.
```

**Hasil:** /admin di jendela penyamaran dialihkan ke /admin/login; /umkm/* tanpa login dialihkan 307; tab Network tidak ada permintaan ke supabase.co.

**Perbaikan:** —

## Debugging dan fitur bonus

Semua prompt bonus (US-07 sampai US-55) di bawah ini ditandai **[SENDIRI]**. Kolom Perbaikan diisi bila ada error yang kamu temukan.

### US-07 List produk [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-07. Buat tabel Produk Kulakan di /admin yang menampilkan semua produk. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Tabel tampil di /admin.

**Perbaikan:** —

### US-08 Tambah produk [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-08. Buat form tambah produk di admin dengan validasi server; produk baru langsung tampil di /katalog. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Susu Segar (Rp 25.000, coret Rp 30.000, 20 slot) tampil di /katalog.

**Perbaikan:** —

### US-09 Ubah produk [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-09. Buat form ubah produk di admin dengan data terisi dari database. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Nama diubah jadi Susu Segar Pak Imam, langsung tampil di /katalog.

**Perbaikan:** —

### US-10 Hapus produk [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-10. Buat tombol hapus produk dengan dialog konfirmasi, hanya untuk admin. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Ada dialog konfirmasi; produk hilang dari /katalog.

**Perbaikan:** —

### US-11 Filter kategori dan pencarian [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-11. Tambah filter kategori dan kolom cari di /katalog dengan tombol Terapkan dan Reset. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Filter Kemasan Cup & Box hanya menampilkan Cup Plastik 16 oz.

**Perbaikan:** —

### US-12 Pilih jumlah atau varian [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-12. Tambah stepper jumlah slot di detail produk; varian dikelola dari admin. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Stepper ada; tombol Varian ada di admin. Belum diuji penuh.

**Perbaikan:** —

### US-13 PWA [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-13. Buat manifest dan ikon PWA (192 dan 512) lewat app/manifest.js dan scripts/buat-ikon.mjs. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** manifest.webmanifest dan pwa-192x192.png termuat di tab Network.

**Perbaikan:** —

### US-14 Deskripsi produk dibuat AI [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-14. Tambah tombol di form produk admin yang membuat deskripsi lewat Gemini dari server (lib/ai.js, timeout 15 detik). Kunci hanya di server. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** UI ada, tetapi belum aktif karena GEMINI_API_KEY belum diisi di Vercel.

**Perbaikan:** —

### US-15 Urutkan produk [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-15. Tambah pilihan urutan (termurah, termahal, terbaru) di /katalog dalam satu query. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Urutan Termahal menampilkan Minyak Goreng Rp 310.000 lalu Tepung Rp 265.000.

**Perbaikan:** —

### US-16 Paginasi [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-16. Tambah paginasi di /katalog dengan tombol Sebelumnya dan Berikutnya. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Muncul "Halaman 1 dari 2" setelah impor 20 produk.

**Perbaikan:** —

### US-17 Produk terkait [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-17. Tampilkan produk terkait (kategori sama) di halaman detail. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Buka detail produk Kopi: bagian Produk terkait menampilkan produk lain dari kategori yang sama, produk itu sendiri tidak ikut tampil, dan klik kartunya membuka detailnya.

**Perbaikan:** —

### US-18 Galeri foto [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-18. Dukung beberapa foto per produk dengan galeri di detail. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Produk dengan 3 foto menampilkan galeri; klik thumbnail mengganti foto utama. Produk tanpa foto tambahan tetap tampil normal.

**Perbaikan:** —

### US-19 Status stok [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-19. Tampilkan status stok/sisa slot di kartu dan detail produk. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Produk sisa slot 5 menampilkan sisa slot; saat sisa slot 0 muncul badge Habis dan tombol pesan nonaktif.

**Perbaikan:** —

### US-20 Harga coret dan badge [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-20. Tampilkan harga normal dicoret dan badge Baru/Terlaris. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Harga coret Rp 45.000 dan badge tampil.

**Perbaikan:** —

### US-21 Keranjang [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-21. Buat /keranjang dengan badge jumlah di header, total, dan tombol kirim semua via WhatsApp. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Badge, total, dan tombol Kirim semua via WhatsApp berfungsi.

**Perbaikan:** —

### US-22 Tentang dan kontak [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-22. Buat halaman /tentang dengan kontak toko dari pengaturan. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: /tentang menampilkan nama toko, alamat, jam buka, dan tombol WhatsApp sesuai isi pengaturan toko; mengubah pengaturan mengubah halaman.

**Perbaikan:** —

### US-23 Bagikan link produk [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-23. Tambah tombol bagikan/salin link di detail produk. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Klik Bagikan di detail produk membuka menu bagikan atau menyalin link; link yang ditempel di tab baru membuka produk yang sama.

**Perbaikan:** —

### US-24 Favorit [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-24. Simpan favorit di browser (try/catch) dan buat halaman /favorit. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Menu Favorit (1) dan halaman /favorit tampil.

**Perbaikan:** —

### US-25 Mode gelap [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-25. Tambah tombol Terang/Gelap di header, tema disimpan, skrip lewat next/script. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Tombol ada di header.

**Perbaikan:** —

### US-26 SEO dan Open Graph [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-26. Tambah metadata dan Open Graph per halaman produk. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** og:title, og:description, twitter:card ada di halaman produk.

**Perbaikan:** —

### US-27 sitemap dan robots [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-27. Buat app/sitemap.js dan app/robots.js memakai NEXT_PUBLIC_SITE_URL. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** BELUM DICEK: buka /sitemap.xml dan /robots.txt.

**Perbaikan:** —

### US-28 404 dan loading [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-28. Buat not-found.js dan loading.js kustom dengan skeleton. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** /halaman-ngawur menampilkan 404 kustom dengan tombol Kembali ke beranda.

**Perbaikan:** —

### US-29 Upload foto [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-29. Buat unggah foto ke bucket produk-foto Supabase Storage lewat server (lib/upload.js), validasi tipe dan ukuran. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Unggah foto JPG di form produk: file masuk bucket produk-foto, foto tampil di kartu dan detail. File bukan gambar atau terlalu besar ditolak dengan pesan jelas.

**Perbaikan:** —

### US-30 Dashboard admin [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-30. Buat kartu ringkasan: total produk, aktif, sisa slot, tanpa kategori. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Kartu tampil di /admin.

**Perbaikan:** —

### US-31 Kelola kategori [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-31. Buat CRUD kategori di admin. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Tambah kategori Telur & Susu, ubah namanya, lalu hapus. Kategori muncul di filter katalog dan form produk sesuai perubahan.

**Perbaikan:** —

### US-32 Aktif/nonaktif produk [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-32. Tambah tombol aktif/nonaktif produk; produk nonaktif tidak tampil publik. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Nonaktifkan produk di admin: produk hilang dari /katalog dan detailnya 404 untuk publik. Aktifkan lagi, produk kembali tampil.

**Perbaikan:** —

### US-33 Cari dan paginasi list admin [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-33. Tambah kolom cari dan paginasi di tabel produk admin. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Kolom cari ada; paginasi belum terlihat. Perlu dilengkapi.

**Perbaikan:** —

### US-34 Validasi form admin [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-34. Validasi form produk di server (lib/validasi.js), error per field. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** BELUM DICEK: kirim form tidak valid dan lihat error.

**Perbaikan:** —

### US-35 Ekspor produk CSV [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-35. Buat tombol ekspor produk ke CSV, hanya admin (401 tanpa login). Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Klik Ekspor CSV di admin mengunduh file berisi semua produk dengan kolom benar. Tanpa login, permintaan ekspor ditolak 401.

**Perbaikan:** —

### US-36 Terakhir dilihat [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-36. Simpan produk terakhir dilihat di browser dan tampilkan di beranda. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Buka 3 produk berbeda: bagian Terakhir dilihat di beranda menampilkan ketiganya dengan yang terbaru paling depan; tetap ada setelah muat ulang.

**Perbaikan:** —

### US-37 Bandingkan 2 produk [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-37. Buat /bandingkan untuk dua produk dengan bar pemilihan. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Pilih 2 produk lewat tombol Bandingkan lalu buka /bandingkan: harga, sisa slot, DP, dan sumber tampil berdampingan. Memilih produk ketiga ditolak atau mengganti yang lama.

**Perbaikan:** —

### US-38 Ulasan dan rating [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-38. Buat form ulasan dengan rating di detail produk, validasi server, batas laju, dan honeypot. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Kirim ulasan bintang 5 dengan nama dan komentar: tampil di detail produk dengan rata-rata rating terbarui. Komentar kosong atau rating di luar 1 sampai 5 ditolak.

**Perbaikan:** —

### US-39 Moderasi ulasan [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-39. Buat /admin/ulasan untuk menampilkan atau menyembunyikan ulasan (kolom tampil). Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Di /admin/ulasan sembunyikan satu ulasan: hilang dari halaman publik tetapi tetap ada di admin. Tampilkan lagi, ulasan kembali muncul.

**Perbaikan:** —

### US-40 Catat klik WhatsApp [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-40. Buat app/api/klik yang mencatat klik ke klik_wa tanpa data pribadi, dengan batas laju. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Request klik (204) terekam saat tombol WhatsApp diklik.

**Perbaikan:** —

### US-41 Produk terlaris [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-41. Tampilkan 5 produk paling diminati di dashboard dari top_produk_klik. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Kartu Paling diminati terisi setelah klik.

**Perbaikan:** —

### US-42 Banner promo [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-42. Buat banner di beranda yang dikelola dari admin. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Isi dan aktifkan banner di admin: tampil di beranda. Nonaktifkan atau kosongkan, banner hilang.

**Perbaikan:** —

### US-43 Pengaturan toko [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-43. Buat halaman pengaturan toko (nomor WA, alamat, jam) dari tabel pengaturan. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: ubah nomor WhatsApp di pengaturan toko, tombol pesan memakai nomor baru (wa.me). Catatan: nomor dan alamat masih perlu diganti dengan data asli.

**Perbaikan:** —

### US-44 Kelola akun admin [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-44. Buat halaman kelola akun admin (tambah dan nonaktifkan) dengan cek role. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Tambah akun admin baru: bisa login ke /admin. Nonaktifkan, login ditolak. Akun UMKM biasa tetap tidak bisa masuk /admin.

**Perbaikan:** —

### US-45 Log aktivitas admin [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-45. Catat aksi admin ke log_admin (lib/log.js) dan tampilkan di admin. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Tambah, ubah, atau hapus produk lalu buka log aktivitas: setiap aksi tercatat dengan admin, aksi, dan waktu.

**Perbaikan:** —

### US-46 Impor CSV [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-46. Buat impor produk dari CSV dengan laporan hasil per baris. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Impor CSV supplier: Berhasil 20 baris, Gagal 0.

**Perbaikan:** —

### US-47 Urutan tampil [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-47. Tambah pengaturan urutan tampil produk di admin. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Ubah urutan tampil dua produk di admin: urutan di /katalog ikut berubah sesuai angka urutan.

**Perbaikan:** —

### US-48 Varian harga per ukuran [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-48. Buat produk_varian dengan harga per ukuran, dihitung ulang di server saat pesan. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Tombol Varian ada di tiap produk. Belum diuji penuh.

**Perbaikan:** —

### US-49 Halaman per kategori [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-49. Buat halaman /kategori/[slug] untuk daftar produk per kategori. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: Buka /kategori/kemasan-cup-box (atau slug kategori lain): hanya produk kategori itu yang tampil; slug ngawur menampilkan 404.

**Perbaikan:** —

### US-50 Asisten AI tanya jawab [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-50. Buat komponen TanyaAI di detail produk memakai Gemini dari server, dengan batas laju. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** UI ada, tetapi menjawab GEMINI_API_KEY kosong di Vercel. Isi kunci lalu Redeploy.

**Perbaikan:** —

### US-51 sampai US-55 (buying group, sudah ada di kode)

Bagian ini ditambahkan karena checklist lama hanya sampai US-50. Statusnya 🟡 (kode ada, belum diuji penuh).

### US-51 Akun UMKM [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-51. Buat /umkm/daftar dan /umkm/login dengan Supabase Auth, sesi UMKM terpisah dari admin. Daftar meminta nama UMKM, nama pemilik, WhatsApp (9 sampai 15 digit), email, password 8 sampai 72 karakter. Tambahkan batas laju dan kolom honeypot website. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: daftar dengan data valid masuk ke /umkm. Email yang sama menampilkan "Email sudah terdaftar. Silakan login." Akun admin yang login di /umkm/login ditolak. Status: kode ada, belum diuji penuh.

**Perbaikan:** —

### US-52 Pesan slot dan bayar DP [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-52. Buat alur pesan slot di app/umkm/pesan dan halaman bayar /umkm/bayar/[id]. Server menghitung ulang total, DP, dan sisa COD dari database; kode invoice INV-YYYYMMDD-XXXXXXXX; metode simulasi VA BCA, VA Mandiri, QRIS; maksimal 10 pesanan per 10 menit per akun. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: pesan 2 slot membuat pesanan berstatus menunggu dengan total dan DP sesuai database. Jumlah di atas sisa slot ditolak "Jumlah melebihi sisa slot (N)." Mengubah harga di form tidak berpengaruh. Status: kode ada, belum diuji penuh.

**Perbaikan:** —

### US-53 Slot atomik [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-53. Buat fungsi bayar_dp_sukses (supabase/04-po.sql) yang mengunci baris pesanan dan mengurangi sisa_slot hanya bila cukup; panggil dari prosesSimulasi. Pesanan final tidak diproses ulang. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: DP sukses mengurangi sisa_slot tepat sebesar jumlah. Slot kurang membuat pesanan gagal dan slot tidak berubah. Dua pembayaran bersamaan tidak membuat sisa_slot negatif. Status: kode ada, belum diuji bersamaan.

**Perbaikan:** —

### US-54 Rekap pesanan admin [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-54. Buat /admin/pesanan dengan kolom ID UMKM, nama UMKM, pesan apa, jumlah, sumber, total, DP, sisa COD, status, waktu; filter status; ekspor CSV hanya admin (401 tanpa login); catatan bahwa pelunasan COD di luar aplikasi. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: pesanan DP sukses muncul di rekap, filter status bekerja, ekspor CSV terunduh saat login admin dan 401 tanpa login. Status: kode ada, belum diuji penuh.

**Perbaikan:** —

### US-55 Bill DP dan pemisahan sesi [SENDIRI]

**Prompt:** Baca AGENTS.md dan docs/user-stories.md bagian US-55. Buat /umkm/bill/[id] dan /umkm/bayar/[id] yang hanya terbuka untuk pemilik pesanan (filter umkm_id), memuat rincian DP, sisa COD, dan tombol cetak. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: pemilik pesanan melihat bill dan bisa mencetak. UMKM lain yang membuka ID itu dialihkan ke /umkm tanpa data (SEC-A). Status: kode ada, SEC-A belum diuji.

**Perbaikan:** —

### US-56 sampai US-59 (tahap lanjutan, belum dibuat)

Prompt-nya ada di [PROMPTS-LANJUTAN.md](PROMPTS-LANJUTAN.md) dengan urutan kerja: Prompt 0, Prompt Audit, SQL 05, US-59, US-58, US-56, US-57. Catat hasilnya di bagian ini setelah dijalankan.

## Keamanan (K-1 sampai K-13)

### K-1 Rahasia tidak bocor [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-1). Pastikan .env.local di .gitignore, hanya .env.local.example di repo, dan lib/supabase/admin.js memakai server-only. Jalankan node scripts/cek-keamanan.mjs. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Repo hanya berisi .env.local.example; admin.js memakai server-only.

**Perbaikan:** —

### K-2 /admin dan /umkm wajib sesi [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-2). Kunci /admin dan /umkm di proxy.js, sesi admin dan UMKM terpisah. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** /admin dialihkan ke login; /umkm/pesan dialihkan 307.

**Perbaikan:** —

### K-3 (judul belum diisi) [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-3). BELUM DIISI: cocokkan dengan AGENTS.md atau docs/user-stories.md, lalu tulis prompt. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Belum dicek.

**Perbaikan:** —

### K-4 Klien anon hanya baca data publik (RLS) [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-4). Baca data publik hanya lewat lib/supabase/public.js dengan RLS aktif; tabel sensitif tanpa policy. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Skenario sukses: kueri tabel pesanan_po dengan kunci publik kosong atau ditolak, sedangkan tabel produk aktif terbaca.

**Perbaikan:** —

### K-5 (judul belum diisi) [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-5). BELUM DIISI: cocokkan dengan AGENTS.md atau docs/user-stories.md, lalu tulis prompt. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Belum dicek.

**Perbaikan:** —

### K-6 Header keamanan [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-6). Atur header di next.config.mjs: X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, HSTS; matikan X-Powered-By. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** curl -sI di production menampilkan semua header; X-Powered-By hilang.

**Perbaikan:** —

### K-7 Tanpa dangerouslySetInnerHTML/eval [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-7). Hapus dangerouslySetInnerHTML dan eval; pasang skrip tema lewat next/script. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Pencarian kode di app/, lib/, components/: tidak ada.

**Perbaikan:** —

### K-8 /admin tidak diindeks [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-8). Tambah X-Robots-Tag noindex,nofollow untuk /admin dan /umkm. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** curl -sI /admin/login menampilkan noindex, nofollow.

**Perbaikan:** —

### K-9 Error tanpa stack trace [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-9). Pastikan halaman error dan not-found tidak menampilkan stack trace, path server, atau pesan database. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** /produk/ngawur menampilkan 404 fallback tanpa detail internal.

**Perbaikan:** —

### K-10 Dependensi aman [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-10). Jalankan npm audit --omit=dev dan perbarui paket bermasalah. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** 0 vulnerabilities; Next.js 16.5.0.

**Perbaikan:** —

### K-11 CSP ketat [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-11). Atur Content-Security-Policy: script-src self tanpa unsafe-eval, connect-src self, frame-ancestors none, base-uri dan form-action self. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** CSP production sesuai (masih ada unsafe-inline untuk script).

**Perbaikan:** —

### K-12 Rate limit [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-12). Pasang pembatas laju di login admin/UMKM, daftar, ulasan, AI, pesan slot, dan /api/klik dengan batasiDb (tabel rate_limit). Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Uji curl 35x POST /api/klik: 429 mulai ke-11. CATATAN: repo masih batasi() memori di UMKM dan klik; selesaikan US-59 lalu uji ulang.

**Perbaikan:** —

### K-13 Tanpa console.log sensitif [SENDIRI]

**Prompt:** Baca AGENTS.md aturan keamanan dan docs/user-stories.md bagian E (K-13). Hapus console.log yang memuat data sensitif. Setelah selesai jalankan node scripts/cek-keamanan.mjs, npm run lint, dan npm run build.

**Hasil:** Pencarian console.log: tidak ada hasil.

**Perbaikan:** —

## Prompt perbaikan (templat)

```text
Ada masalah di [US/K-nomor].
Langkah: ...
Harapan: ...
Kenyataan: ...
Error: ... (tanpa kunci rahasia)

Cari akar masalahnya dulu, jelaskan singkat, perbaiki seminimal mungkin.
Jangan melonggarkan aturan keamanan. Lalu jalankan cek-keamanan, lint, dan build.
```
