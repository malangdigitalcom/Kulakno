# User Stories — Kulakno

Katalog group buying bahan baku untuk UMKM Malang (kafe, restoran, warkop, katering).
Turunan dari `PRD-Kulakno-Group-Buying-UMKM-Malang.docx`. Dokumen ini dipakai sebagai acuan kerja bersama AI Agent.

## Cara memakai dokumen ini

- Kerjakan **satu epic atau beberapa story kecil per sesi prompt**, urut sesuai bagian "Urutan pengerjaan".
- Sebuah story selesai hanya jika semua **Kriteria Penerimaan (KP)**-nya lulus dan diuji manual.
- Catat setiap prompt dan hasilnya di `PROMPTS.md`.
- Hal yang belum diketahui ditulis **"belum dikonfirmasi"**. Jangan mengarang data usaha, harga, atau nama supplier.

## Konteks singkat

| Item | Isi |
|---|---|
| Stack | Next.js (App Router), Supabase (Postgres, Auth, Storage), Vercel |
| Peran | **Pembeli UMKM** (publik, tanpa login) dan **Admin** (satu akun terproteksi) |
| Supplier | Tidak punya akun dan tidak mengakses aplikasi |
| Pemesanan | Lewat WhatsApp Admin dengan pesan terformat |
| Bahasa UI | Indonesia, mata uang Rupiah (`Rp12.500`) |
| Prioritas | **M** = wajib MVP, **B** = bonus eksplorasi katalog, **P** = penyesuaian ringan group buying |

## Di luar lingkup (jangan dibangun)

Login atau dashboard supplier, marketplace multi-penjual, akun pembeli, keranjang multi-item, kurir dan resi, akuntansi/ERP, refund otomatis di dalam aplikasi.

## Model data (`public.produk`)

| Kolom | Tipe | Publik? |
|---|---|---|
| id | bigint PK | ya |
| kode_produk | text (mis. `GB-001`) | ya |
| nama_produk, kategori, deskripsi, foto_url, satuan_porsi | text | ya |
| harga_grosir | numeric | ya |
| harga_eceran_normal | numeric, opsional | ya |
| kuota_target, kuota_terisi | int4 | ya |
| batas_po | date | ya |
| po_dibuka | boolean (saklar buka/tutup PO manual) | ya |
| status_aktif | boolean | ya |
| created_at | timestamptz | ya |
| **catatan_supplier** | text | **TIDAK. Hanya Admin.** |

Aturan turunan: `sisa_kuota = kuota_target - kuota_terisi`. Produk dianggap **penuh** jika `sisa_kuota <= 0`, dan **ditutup** jika `batas_po` sudah lewat atau PO ditutup manual.

---

## Epic 0 — Fondasi

### US-01 — Inisialisasi proyek `M`
Sebagai pengembang, saya ingin kerangka proyek siap, agar fitur bisa dibangun bertahap.
- KP1: Proyek Next.js berjalan lokal dan terhubung ke Supabase.
- KP2: Ada `AGENTS.md`, `docs/user-stories.md`, dan `PROMPTS.md` di repositori.
- KP3: Repositori tersambung ke Vercel dan build awal sukses.

### US-02 — Skema tabel dan data awal `M`
Sebagai Admin, saya ingin tabel produk dan contoh data tersedia, agar katalog bisa diuji.
- KP1: Tabel `produk` dibuat sesuai model data di atas.
- KP2: Seed berisi minimal 3 produk contoh: GB-001 cup plastik polos, GB-002 paper cup polos, GB-003 biji kopi sangrai. Harga dan foto ditandai data simulasi.
- KP3: Nilai `kuota_terisi` tidak boleh negatif dan tidak boleh melebihi `kuota_target` (constraint database).

### US-03 — Row Level Security dan kolom privat `M`
Sebagai Admin, saya ingin data supplier tidak pernah bocor ke publik.
- KP1: RLS aktif pada tabel `produk`. Publik hanya boleh membaca. Tulis hanya untuk pengguna terautentikasi.
- KP2: Query halaman publik hanya memilih kolom publik. `catatan_supplier` tidak pernah dipilih.
- KP3: Di tab Network browser, tidak ada respons publik yang memuat `catatan_supplier`.

### US-04 — Variabel lingkungan dan rahasia `M`
Sebagai pemilik proyek, saya ingin kunci rahasia aman.
- KP1: `SUPABASE_SECRET_KEY` dan kunci AI hanya dipakai di sisi server, tidak ada awalan `NEXT_PUBLIC_`.
- KP2: `.env.local` ada di `.gitignore`. Rahasia produksi disimpan di Vercel Environment Variables.
- KP3: Nomor WhatsApp Admin disimpan sebagai variabel konfigurasi (lihat US-23).

---

## Epic 1 — Katalog publik

### US-05 — Melihat daftar paket `M`
Sebagai Pembeli UMKM, saya ingin membuka katalog tanpa login, agar langsung melihat paket yang tersedia.
- KP1: Halaman `/` menampilkan produk dengan `status_aktif = true` dari Supabase.
- KP2: Tidak ada nama atau kontak supplier di layar.
- KP3: Tidak perlu login atau registrasi.

### US-06 — Kartu produk yang informatif `M`
Sebagai Pembeli UMKM, saya ingin tiap kartu memuat info penting, agar bisa membandingkan paket cepat.
- KP1: Kartu menampilkan foto, nama, kategori, satuan porsi, harga patungan grosir, dan tanggal tutup PO.
- KP2: Harga eceran pembanding tampil dicoret jika ada.
- KP3: Progress bar kuota menampilkan teks seperti `14 / 20 porsi` dan lebar bar sesuai persentase terisi.

### US-07 — Pencarian langsung `B`
Sebagai Pembeli UMKM, saya ingin mencari bahan baku lewat kata kunci.
- KP1: Kolom pencarian memfilter berdasarkan nama dan deskripsi secara langsung (dengan jeda ketik sekitar 300 ms).
- KP2: Pencarian tidak membedakan huruf besar kecil.
- KP3: Hasil kosong menampilkan pesan "Belum ada paket patungan tersedia".

### US-08 — Filter kategori `B`
- KP1: Pembeli dapat memilih satu kategori (mis. Kemasan, Kopi).
- KP2: Daftar kategori diambil dari data produk, bukan ditulis tetap.
- KP3: Filter dapat digabung dengan pencarian.

### US-09 — Filter status PO `B`
- KP1: Pilihan "Dibuka" dan "Penuh/Ditutup" memfilter daftar.
- KP2: Definisi status mengikuti aturan turunan di bagian model data.
- KP3: Dapat digabung dengan pencarian dan kategori.

### US-10 — Tombol reset filter `B`
- KP1: Satu tombol mengosongkan pencarian, kategori, dan status.
- KP2: Daftar kembali ke halaman 1.

### US-11 — Paginasi katalog `B`
- KP1: Katalog menampilkan 8–12 produk per halaman.
- KP2: Navigasi halaman tidak membuat filter hilang.
- KP3: Nomor halaman tercermin di URL (`?page=2`) agar bisa dibagikan.

### US-12 — Status memuat, kosong, dan gagal pada katalog `M`
- KP1: Saat memuat tampil skeleton kartu.
- KP2: Jika gagal, tampil pesan ramah dan tombol "Muat ulang". Stack trace tidak tampil.
- KP3: Jika tidak ada produk aktif, tampil "Belum ada paket patungan tersedia".

---

## Epic 2 — Detail produk dan kalkulator

### US-13 — Halaman detail produk `M`
Sebagai Pembeli UMKM, saya ingin melihat spesifikasi lengkap sebelum memesan.
- KP1: Rute `/produk/[id]` menampilkan foto, kode produk, nama, kategori, deskripsi lengkap, satuan porsi, harga patungan vs eceran, dan tanggal batas PO.
- KP2: Visual sisa slot kuota tampil (progress bar dan teks sisa).
- KP3: Tidak ada data supplier.

### US-14 — Halaman 404 informatif `M`
- KP1: ID tidak valid atau produk tidak aktif menampilkan halaman 404 berisi tautan kembali ke katalog.
- KP2: Tidak ada pesan error teknis.

### US-15 — Kalkulator jumlah porsi `P`
- KP1: Ada tombol (−) dan (+) serta tampilan jumlah. Nilai awal 1.
- KP2: Tombol cukup besar untuk jempol di layar 360 px.
- KP3: Jumlah tidak bisa kurang dari 1.

### US-16 — Batas maksimum sebesar sisa kuota `P`
- KP1: Jumlah tidak bisa melebihi `sisa_kuota`.
- KP2: Tombol (+) nonaktif saat batas tercapai, disertai keterangan "Maksimal sisa kuota".

### US-17 — Total tagihan dan estimasi hemat `P`
- KP1: Total Harga Patungan = `jumlah × harga_grosir`.
- KP2: Estimasi Hemat = `jumlah × (harga_eceran_normal − harga_grosir)`, hanya tampil jika harga eceran diisi dan lebih besar.
- KP3: Angka diperbarui langsung saat jumlah berubah dan diformat Rupiah.

### US-18 — Kembali ke katalog `M`
- KP1: Tombol "Kembali ke katalog" mempertahankan filter dan halaman sebelumnya.

---

## Epic 3 — Pemesanan lewat WhatsApp

### US-19 — Pesan WhatsApp terformat `M`
Sebagai Pembeli UMKM, saya ingin memesan lewat satu ketukan.
- KP1: Tombol membuka `wa.me` (atau WhatsApp Web) ke nomor Admin dengan pesan otomatis.
- KP2: Pesan berisi: Kode Produk, Nama Bahan Baku, Satuan Porsi, Jumlah Porsi, dan Total Estimasi Tagihan.
- KP3: Format pesan konsisten, satu informasi per baris.

### US-20 — Pesan tanpa data supplier `M`
- KP1: Pesan tidak pernah memuat nama atau kontak supplier.

### US-21 — Tombol nonaktif saat penuh atau ditutup `M`
- KP1: Jika `sisa_kuota <= 0` atau `batas_po` lewat atau PO ditutup, tombol nonaktif berlabel "Kuota Penuh / PO Ditutup".
- KP2: Kalkulator ikut nonaktif.

### US-22 — Encoding URL aman `M`
- KP1: Teks pesan di-encode (`encodeURIComponent`) sehingga baris baru, simbol, dan spasi tidak merusak tautan.

### US-23 — Nomor WhatsApp Admin dari konfigurasi `M`
- KP1: Nomor diambil dari variabel konfigurasi dengan format internasional tanpa tanda plus. Nilai awal "belum dikonfirmasi".
- KP2: Jika belum diisi, tombol pesan menampilkan keterangan bahwa kontak belum tersedia, bukan error.

---

## Epic 4 — Autentikasi dan proteksi Admin

### US-24 — Login Admin `M`
- KP1: Halaman `/admin/login` menerima email dan password (Supabase Auth).
- KP2: Login gagal menampilkan pesan umum tanpa membocorkan apakah email atau password yang salah.
- KP3: Setelah berhasil, diarahkan ke `/admin`.

### US-25 — Proteksi rute dan endpoint admin `M`
- KP1: Akses `/admin` tanpa sesi sah diarahkan ke `/admin/login`.
- KP2: Semua endpoint yang mengubah data menolak permintaan tanpa sesi sah (respons 401).
- KP3: Pemeriksaan dilakukan di server, bukan hanya menyembunyikan tombol.

### US-26 — Logout bersih `M`
- KP1: Tombol logout menghapus sesi dan mengarahkan ke halaman login.
- KP2: Tombol Kembali pada browser tidak membuka halaman admin tanpa sesi.

### US-27 — Ganti password `M`
- KP1: Admin memasukkan password lama dan baru. Password baru harus kuat (minimal 12 karakter, kombinasi huruf dan angka).
- KP2: Berhasil menampilkan konfirmasi. Gagal menampilkan alasan yang aman.

### US-28 — Pendaftaran publik dinonaktifkan `M`
- KP1: Pengaturan "Allow new users to sign up" di Supabase Auth dimatikan.
- KP2: Tidak ada halaman atau endpoint registrasi di aplikasi.

### US-29 — Sesi kedaluwarsa `M`
- KP1: Saat sesi habis, aksi admin menampilkan pesan "Sesi berakhir" dan mengarahkan ke login tanpa kehilangan tampilan error teknis.

### US-30 — Password bawaan wajib diganti `M`
- KP1: Akun admin awal dibuat dengan password sementara. Setelah login pertama, aplikasi meminta penggantian sebelum membuka dashboard.

---

## Epic 5 — Pengelolaan produk oleh Admin

### US-31 — Daftar produk di dashboard `M`
- KP1: Tabel menampilkan semua produk (aktif dan nonaktif): kode, nama, kuota `terisi/target`, status PO, dan kolom **Catatan Internal Supplier**.
- KP2: Catatan supplier hanya tampil di halaman admin.
- KP3: Tabel nyaman dipakai di HP (kartu atau gulir terkontrol, tanpa gulir horizontal pada halaman).

### US-32 — Tambah produk `M`
- KP1: Formulir mengisi semua kolom produk, termasuk `catatan_supplier` opsional.
- KP2: Kode produk otomatis menyarankan nomor berikutnya (`GB-004`) dan harus unik.
- KP3: Berhasil menampilkan konfirmasi dan produk muncul di daftar.

### US-33 — Ubah produk `M`
- KP1: Formulir terisi data lama. Perubahan tersimpan dan langsung terlihat di katalog publik.

### US-34 — Hapus produk dengan konfirmasi `M`
- KP1: Menghapus memunculkan dialog konfirmasi yang menyebut nama produk.
- KP2: Batal tidak mengubah apa pun.

### US-35 — Unggah foto produk `M`
- KP1: Foto diunggah ke Supabase Storage dan URL tersimpan di `foto_url`.
- KP2: Hanya JPEG, PNG, dan WebP. Ukuran maksimum sekitar 2 MB. Selain itu ditolak dengan pesan jelas.
- KP3: Pratinjau foto tampil sebelum disimpan.

### US-36 — Validasi input formulir `M`
- KP1: Nama dan kode tidak boleh kosong.
- KP2: Harga dan kuota harus angka, tidak negatif. Harga eceran, jika diisi, tidak boleh lebih kecil dari harga grosir.
- KP3: Tanggal batas PO harus tanggal valid. Validasi dilakukan di klien dan diulang di server.

### US-37 — Catatan internal supplier `M`
- KP1: Admin dapat menyimpan nama supplier, kontak, dan harga modal di `catatan_supplier`.
- KP2: Kolom ini tidak ikut terkirim ke endpoint publik, tidak ada di pesan WhatsApp, dan tidak dikirim ke AI.

### US-38 — Aktifkan atau nonaktifkan produk `M`
- KP1: Saklar `status_aktif` menyembunyikan produk dari katalog tanpa menghapusnya.

---

## Epic 6 — Kuota dan status PO

### US-39 — Perbarui kuota terisi dengan cepat `P`
Sebagai Admin, saya ingin memperbarui kuota setiap ada pembayaran masuk via WhatsApp.
- KP1: Tersedia tombol +1, −1, dan input angka langsung.
- KP2: Nilai tidak bisa kurang dari 0 atau melebihi `kuota_target`.
- KP3: Perubahan langsung terlihat di progress bar katalog publik.

### US-40 — Buka dan tutup PO manual `P`
- KP1: Saklar mengubah status PO antara Dibuka dan Ditutup.
- KP2: PO yang ditutup membuat tombol pesan di katalog nonaktif.

### US-41 — PO tertutup otomatis setelah tanggal batas `P`
- KP1: Jika `batas_po` sudah lewat, produk dianggap ditutup di katalog dan detail, tanpa menunggu Admin.
- KP2: Perhitungan memakai zona waktu Asia/Jakarta.

### US-42 — Validasi kuota di server `M`
- KP1: Server menghitung ulang sisa kuota dan status PO, tidak mempercayai nilai dari klien.
- KP2: Permintaan dengan kuota di luar batas ditolak (respons 400).

### US-43 — Ringkasan dashboard `P`
- KP1: Bagian atas dashboard menampilkan jumlah produk, jumlah PO dibuka, dan jumlah PO penuh.
- KP2: Daftar produk yang batas PO-nya kurang dari 3 hari ditandai.

---

## Epic 7 — Deskripsi produk dengan AI

### US-44 — Buat deskripsi dengan AI `M`
- KP1: Tombol "Buat Deskripsi dengan AI" di formulir mengisi kolom deskripsi dari nama, kategori, dan satuan produk.
- KP2: Pemanggilan AI dilakukan dari server. Kunci AI tidak ada di browser.
- KP3: Hasil bisa disunting Admin sebelum disimpan.

### US-45 — Deskripsi AI netral dan gagal dengan aman `M`
- KP1: Prompt melarang menyebut merek, pemasok, atau klaim yang tidak diberikan (mis. sertifikasi, klaim kesehatan).
- KP2: `catatan_supplier` tidak pernah dikirim ke AI.
- KP3: Jika AI gagal atau lambat, tampil pesan ramah dan Admin tetap bisa mengetik manual.

---

## Epic 8 — PWA dan kenyamanan di HP

### US-46 — Manifest dan ikon aplikasi `M`
- KP1: `manifest.webmanifest` memuat nama "Kulakno", warna tema, dan ikon (192 dan 512 px).
- KP2: Palet mengikuti usulan PRD: biru tua dengan aksen perunggu atau emas.

### US-47 — Service worker dan bisa diinstal `M`
- KP1: Aplikasi bisa ditambahkan ke layar utama di Chrome Android.
- KP2: Saat offline, halaman menampilkan layar "Tidak ada koneksi" yang ramah, bukan error browser.
- KP3: Data harga dan kuota tidak dipakai dari cache lama tanpa penanda.

### US-48 — Responsif 360–390 px `M`
- KP1: Katalog, detail, dan dashboard tidak memiliki gulir horizontal pada lebar 360 px.
- KP2: Tombol (−)/(+) dan tombol WhatsApp mudah dijangkau ibu jari (tinggi sentuh minimal 44 px).

### US-49 — Loading dan koneksi tidak stabil `M`
- KP1: Setiap halaman data memiliki skeleton atau spinner, status kosong, dan pesan gagal dengan tombol muat ulang.

---

## Epic 9 — Rilis dan pengujian

### US-50 — Deploy dan uji penerimaan `M`
- KP1: Aplikasi terdeploy di Vercel dan terhubung ke Supabase produksi.
- KP2: Daftar uji di bawah lulus di HP dan desktop.
- KP3: Data produk riil sudah dikonfirmasi dan disetujui pengelola katalog.
- KP4: Pesan error tidak membocorkan stack trace atau struktur database.

**Uji Pembeli:** buka katalog tanpa login. Uji pencarian, kategori, status PO, dan paginasi. Pastikan tidak ada nama supplier di layar maupun respons Network.

**Uji Detail dan WhatsApp:** ubah jumlah di kalkulator dan pastikan tidak melebihi sisa kuota. Cek total dan hemat. Klik pesan dan cek format pesan.

**Uji Admin dan keamanan:** akses `/admin` tanpa login (harus ditolak). Login, tambah produk, buat deskripsi AI, unggah foto, ubah kuota, lalu cek katalog publik. Uji harga negatif (harus ditolak). Uji ganti password dan logout.

---

## Urutan pengerjaan yang disarankan

1. Epic 0 (US-01 sampai US-04)
2. Epic 4 (US-24 sampai US-30), agar proteksi ada sebelum fitur admin
3. Epic 5 (US-31 sampai US-38), agar data bisa diisi lewat aplikasi
4. Epic 1 dan 2 (US-05 sampai US-18)
5. Epic 3 (US-19 sampai US-23)
6. Epic 6 (US-39 sampai US-43)
7. Epic 7 (US-44, US-45)
8. Epic 8 (US-46 sampai US-49)
9. Epic 9 (US-50)

## Pemetaan 13 poin keamanan ke story

| # | Poin keamanan | Story |
|---|---|---|
| 1 | Proteksi rute dan endpoint admin | US-25 |
| 2 | Pendaftaran publik nonaktif | US-28 |
| 3 | Password kuat, ganti password | US-27, US-30 |
| 4 | Data internal supplier disembunyikan | US-03, US-37 |
| 5 | Kunci rahasia hanya di server | US-04, US-44 |
| 6 | Row Level Security | US-03 |
| 7 | Validasi dan sanitasi input | US-36 |
| 8 | Keamanan unggah foto | US-35 |
| 9 | Encoding URL WhatsApp | US-22 |
| 10 | Validasi kuota di server | US-42 |
| 11 | Sesi dan logout | US-26, US-29 |
| 12 | Perlindungan variabel lingkungan | US-04 |
| 13 | Pesan error aman | US-12, US-14, US-50 |

## Catatan untuk AI Agent

- Jangan menambah fitur di luar daftar ini tanpa persetujuan.
- Jangan pernah menampilkan, mengirim, atau mencatat `catatan_supplier` di luar halaman admin.
- Bila ada keputusan produk yang belum jelas (harga, nomor WhatsApp, kebijakan PO tidak tercapai), tulis "belum dikonfirmasi" dan tanyakan, jangan menebak.
- Setelah tiap story selesai, jalankan KP-nya satu per satu dan laporkan hasilnya.
