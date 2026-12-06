# User Stories & Kriteria Selesai: Kulakno

Dokumen terkait: [PRD.md](PRD.md) · [rancangan-teknis.md](rancangan-teknis.md) · [schema.sql](schema.sql) · [AGENTS.md](AGENTS.md)

**Cara membaca.** Setiap kriteria adalah hal yang bisa kamu cek sendiri di `localhost:3000` atau di Supabase.
Legenda status:
✅ ada dan sudah dicek · 🟡 ada di kode, belum diuji penuh · ⚪ belum dicek · ⏸ ada tetapi butuh kunci (GEMINI_API_KEY) · ⬜ belum dibuat.
Status US-01 sampai US-50 diambil dari checklist Kulakno-US-K-checklist; US-51 sampai US-59 dari kode repo (commit `e5820da`, **belum dijalankan ulang**).
Prompt tiap story ada di [PROMPTS.md](PROMPTS.md) (US-01 sampai US-55 dan K-1 sampai K-13) dan [PROMPTS-LANJUTAN.md](PROMPTS-LANJUTAN.md) (US-56 sampai US-59).

---

## A. Fitur wajib

### US-01 ✅ Katalog dari database
**Sebagai** pengunjung, **saya ingin** melihat daftar produk kulakan, **sehingga** saya tahu apa yang tersedia.
- [ ] Beranda dan `/katalog` menampilkan produk aktif dari tabel `produk`.
- [ ] Setiap kartu menampilkan nama, harga per slot, harga normal (dicoret bila ada), dan sisa slot.
- [ ] Tabel kosong menampilkan "Belum ada produk kulakan yang dibuka."
- [ ] Gagal mengambil data menampilkan pesan error yang jelas.
- [ ] Mengubah nama produk di Supabase mengubah tampilan setelah dimuat ulang.

### US-02 ✅ Halaman detail produk
**Sebagai** pengunjung, **saya ingin** melihat detail satu produk, **sehingga** saya bisa memutuskan membeli.
- [ ] `/produk/[id]` menampilkan nama, harga, sumber, DP, deskripsi, foto, dan sisa slot.
- [ ] ID yang tidak ada atau produk nonaktif menampilkan halaman "tidak ditemukan".

### US-03 ✅ Pesan lewat WhatsApp
**Sebagai** pengunjung, **saya ingin** menghubungi koordinator lewat WhatsApp, **sehingga** saya bisa bertanya atau memesan.
- [ ] Tombol membuka `https://wa.me/<nomor>` di tab baru dengan pesan otomatis (nama produk, harga, jumlah slot, estimasi total).
- [ ] Pesan di-encode dengan `encodeURIComponent`. Nomor berasal dari pengaturan toko.
- [ ] Nomor di pengaturan sudah **diganti dengan nomor asli** (bukan placeholder).

### US-04 ✅ Login admin
**Sebagai** koordinator, **saya ingin** masuk dengan email dan password, **sehingga** hanya saya yang mengelola produk.
- [ ] Login berhasil masuk ke `/admin`. Password salah menampilkan "Email atau password salah."
- [ ] Akun non-admin ditolak dengan pesan "Akun ini bukan akun admin."
- [ ] Tombol Keluar mengakhiri sesi dan kembali ke `/admin/login`.
- [ ] Percobaan login dibatasi (10 kali per 10 menit per IP).

### US-05 ✅ Ganti password admin
**Sebagai** koordinator, **saya ingin** mengganti password, **sehingga** password bawaan tidak dipakai terus.
- [ ] Password baru minimal 8 karakter dan harus sama dengan konfirmasinya (dicek di server).
- [ ] Pesan berhasil atau error tampil jelas. Login dengan password lama gagal setelah diganti.

### US-06 ✅ Kunci semua halaman admin
**Sebagai** koordinator, **saya ingin** halaman admin tertutup untuk orang lain, **sehingga** data tidak bocor.
- [ ] Membuka `/admin/...` tanpa login (jendela penyamaran) dialihkan ke `/admin/login`.
- [ ] Setiap Server Action admin memeriksa login di server, bukan hanya `proxy.js`.
- [ ] Tab Network di browser tidak menampilkan permintaan ke `supabase.co`.

---

## B. Fitur bonus yang sudah ada di kode (US-07 sampai US-50)

### US-07 ✅ List produk (10 poin)
**Sebagai** koordinator, **saya ingin** melihat daftar semua produk, **sehingga** saya bisa mengelolanya.
- [ ] Tabel Produk Kulakan di /admin menampilkan nama, kategori, harga, sisa slot, dan status.
- [ ] Hanya admin yang login yang bisa membuka halaman ini.

### US-08 ✅ Tambah produk (10 poin)
**Sebagai** koordinator, **saya ingin** menambah produk lewat form, **sehingga** katalog selalu terbarui.
- [ ] Form menyimpan produk baru dan langsung tampil di /katalog.
- [ ] Data tidak valid menampilkan error per kolom.

### US-09 ✅ Ubah produk (10 poin)
**Sebagai** koordinator, **saya ingin** mengubah data produk, **sehingga** harga dan stok tetap akurat.
- [ ] Form Ubah terisi data lama dan perubahan tampil setelah disimpan.
- [ ] Aksi dicek sesi admin di server.

### US-10 ✅ Hapus produk (10 poin)
**Sebagai** koordinator, **saya ingin** menghapus produk, **sehingga** produk yang tidak dijual tidak tampil.
- [ ] Ada dialog konfirmasi sebelum hapus.
- [ ] Produk hilang dari /katalog setelah dihapus.

### US-11 ✅ Filter kategori dan pencarian (10 poin)
**Sebagai** pengunjung, **saya ingin** memfilter dan mencari produk, **sehingga** saya cepat menemukan bahan.
- [ ] Filter kategori hanya menampilkan produk kategori itu.
- [ ] Tombol Terapkan dan Reset berfungsi.

### US-12 🟡 Pilih jumlah atau varian (10 poin)
**Sebagai** UMKM, **saya ingin** memilih jumlah slot dan ukuran, **sehingga** pesanan sesuai kebutuhan.
- [ ] Stepper jumlah slot tampil di detail produk dan tidak melebihi sisa slot.
- [ ] Varian dikelola dari admin dan harga mengikuti varian.

### US-13 ✅ PWA (10 poin)
**Sebagai** pengunjung, **saya ingin** memasang aplikasi di layar HP, **sehingga** saya mengaksesnya seperti aplikasi.
- [ ] manifest.webmanifest dan ikon 192/512 termuat (tab Network).
- [ ] Aplikasi bisa dipasang dari browser.

### US-14 ⏸ Deskripsi produk dibuat AI (10 poin)
**Sebagai** koordinator, **saya ingin** deskripsi dibuat otomatis, **sehingga** saya hemat waktu.
- [ ] Tombol di form produk mengisi deskripsi lewat Gemini dari server.
- [ ] Kunci hanya di server; gagal atau timeout 15 detik menampilkan pesan jelas.
- [ ] Butuh GEMINI_API_KEY di Vercel dan Redeploy.

### US-15 ✅ Urutkan produk (5 poin)
**Sebagai** pengunjung, **saya ingin** mengurutkan produk, **sehingga** saya membandingkan harga.
- [ ] Pilihan termurah, termahal, terbaru mengubah urutan di /katalog.

### US-16 ✅ Paginasi (10 poin)
**Sebagai** pengunjung, **saya ingin** melihat produk per halaman, **sehingga** halaman tetap ringan.
- [ ] Tampil "Halaman 1 dari N" dengan tombol Sebelumnya dan Berikutnya.

### US-17 ✅ Produk terkait (5 poin)
**Sebagai** pengunjung, **saya ingin** melihat produk serupa, **sehingga** saya menemukan alternatif.
- [ ] Detail produk menampilkan produk sekategori, tidak termasuk produk itu sendiri.

### US-18 ✅ Galeri foto (10 poin)
**Sebagai** pengunjung, **saya ingin** melihat beberapa foto produk, **sehingga** saya menilai kondisi barang.
- [ ] Produk dengan banyak foto menampilkan galeri; produk tanpa foto tambahan tetap normal.

### US-19 ✅ Status stok (5 poin)
**Sebagai** pengunjung, **saya ingin** melihat sisa slot, **sehingga** saya tahu produk masih tersedia.
- [ ] Sisa slot tampil di kartu dan detail; sisa 0 menampilkan Habis.

### US-20 ✅ Harga coret dan badge (5 poin)
**Sebagai** pengunjung, **saya ingin** melihat harga normal dan badge, **sehingga** saya tahu hematnya.
- [ ] Harga normal dicoret bila ada; badge Baru/Terlaris tampil.

### US-21 ✅ Keranjang (15 poin)
**Sebagai** pengunjung, **saya ingin** mengumpulkan beberapa produk, **sehingga** saya memesan semuanya sekaligus.
- [ ] /keranjang menampilkan badge jumlah, total, dan tombol Kirim semua via WhatsApp.

### US-22 ✅ Tentang dan kontak toko (5 poin)
**Sebagai** pengunjung, **saya ingin** melihat profil dan kontak toko, **sehingga** saya percaya dan bisa menghubungi.
- [ ] /tentang memakai data dari pengaturan toko.

### US-23 ✅ Bagikan link produk (5 poin)
**Sebagai** pengunjung, **saya ingin** membagikan link produk, **sehingga** teman bisa membukanya.
- [ ] Tombol bagikan atau salin link membuka produk yang sama.

### US-24 ✅ Favorit (10 poin)
**Sebagai** pengunjung, **saya ingin** menyimpan produk favorit, **sehingga** saya mudah kembali.
- [ ] Menu Favorit menampilkan jumlah; /favorit mendaftar produknya.
- [ ] Tersimpan di browser; tetap jalan bila penyimpanan gagal.

### US-25 ✅ Mode gelap (10 poin)
**Sebagai** pengunjung, **saya ingin** memilih tema terang atau gelap, **sehingga** nyaman dibaca.
- [ ] Tombol di header mengganti tema dan pilihan diingat.

### US-26 ✅ SEO dan Open Graph (5 poin)
**Sebagai** koordinator, **saya ingin** tautan tampil rapi saat dibagikan, **sehingga** lebih banyak orang membuka.
- [ ] og:title, og:description, twitter:card ada di halaman produk.

### US-27 ⚪ sitemap.xml dan robots.txt (5 poin)
**Sebagai** koordinator, **saya ingin** mesin pencari bisa memetakan situs, **sehingga** produk mudah ditemukan.
- [ ] /sitemap.xml dan /robots.txt terbuka dan memakai NEXT_PUBLIC_SITE_URL.
- [ ] /admin tidak masuk sitemap.

### US-28 ✅ Halaman 404 dan loading (5 poin)
**Sebagai** pengunjung, **saya ingin** melihat halaman jelas saat salah alamat atau memuat, **sehingga** saya tidak bingung.
- [ ] /halaman-ngawur menampilkan 404 kustom dengan tombol Kembali ke beranda.
- [ ] Skeleton tampil saat memuat.

### US-29 ✅ Unggah foto ke Storage (15 poin)
**Sebagai** koordinator, **saya ingin** mengunggah foto produk, **sehingga** saya tidak perlu tempel link.
- [ ] Foto masuk bucket produk-foto dan tampil di kartu serta detail.
- [ ] Tipe atau ukuran tidak valid ditolak.

### US-30 ✅ Dashboard ringkasan (10 poin)
**Sebagai** koordinator, **saya ingin** melihat ringkasan, **sehingga** saya tahu kondisi toko sekilas.
- [ ] Kartu total produk, aktif, sisa slot, dan tanpa kategori tampil.

### US-31 ✅ Kelola kategori (15 poin)
**Sebagai** koordinator, **saya ingin** menambah dan mengubah kategori, **sehingga** produk tertata.
- [ ] Tambah, ubah, hapus kategori; hasilnya tampil di filter dan form produk.

### US-32 ✅ Aktif atau nonaktifkan produk (10 poin)
**Sebagai** koordinator, **saya ingin** menyembunyikan produk tanpa menghapus, **sehingga** bisa dibuka lagi nanti.
- [ ] Produk nonaktif tidak tampil publik dan detailnya 404.

### US-33 🟡 Cari dan paginasi di list admin (10 poin)
**Sebagai** koordinator, **saya ingin** mencari produk di admin, **sehingga** saya cepat menemukannya.
- [ ] Kolom cari memfilter tabel produk.
- [ ] Paginasi muncul bila produk banyak (belum terlihat).

### US-34 ⚪ Validasi form admin di server (10 poin)
**Sebagai** koordinator, **saya ingin** data tidak valid ditolak, **sehingga** data tetap bersih.
- [ ] Form tidak valid menampilkan error per kolom (lib/validasi.js).
- [ ] Validasi tidak hanya di browser.

### US-35 ✅ Ekspor produk ke CSV (10 poin)
**Sebagai** koordinator, **saya ingin** mengunduh data produk, **sehingga** saya punya cadangan.
- [ ] Tombol mengunduh CSV; tanpa login mendapat 401.

### US-36 ✅ Terakhir dilihat (5 poin)
**Sebagai** pengunjung, **saya ingin** melihat produk yang baru saya buka, **sehingga** saya mudah melanjutkan.
- [ ] Daftar di beranda dari penyimpanan browser, terbaru paling depan.

### US-37 ✅ Bandingkan 2 produk (15 poin)
**Sebagai** pengunjung, **saya ingin** membandingkan dua produk, **sehingga** saya memilih yang cocok.
- [ ] /bandingkan menampilkan harga, slot, DP, dan sumber berdampingan.

### US-38 ✅ Ulasan dan rating (15 poin)
**Sebagai** pengunjung, **saya ingin** menulis ulasan, **sehingga** orang lain terbantu.
- [ ] Ulasan dan rating tampil di detail produk.
- [ ] Divalidasi di server, dibatasi lajunya, ada honeypot.

### US-39 ✅ Moderasi ulasan (10 poin)
**Sebagai** koordinator, **saya ingin** menyembunyikan ulasan tidak pantas, **sehingga** reputasi toko terjaga.
- [ ] /admin/ulasan menampilkan atau menyembunyikan ulasan (kolom tampil).

### US-40 ✅ Catat klik WhatsApp (10 poin)
**Sebagai** koordinator, **saya ingin** tahu produk yang diklik, **sehingga** saya mengukur minat.
- [ ] Klik tercatat ke klik_wa (204) tanpa data pribadi.
- [ ] Melebihi batas laju mendapat 429.

### US-41 ✅ Produk terlaris di dashboard (10 poin)
**Sebagai** koordinator, **saya ingin** melihat 5 produk paling diminati, **sehingga** saya menyiapkan stok.
- [ ] Kartu Paling diminati terisi dari top_produk_klik.

### US-42 ✅ Banner promo (10 poin)
**Sebagai** koordinator, **saya ingin** memasang banner di beranda, **sehingga** promo terlihat.
- [ ] Banner dikelola dari admin dan tampil di beranda.

### US-43 ✅ Pengaturan toko (15 poin)
**Sebagai** koordinator, **saya ingin** mengubah nomor WA, alamat, dan jam, **sehingga** tanpa mengubah kode.
- [ ] Perubahan langsung dipakai tombol WhatsApp dan halaman Tentang.
- [ ] Nomor dan alamat asli menggantikan placeholder.

### US-44 ✅ Kelola akun admin (15 poin)
**Sebagai** koordinator, **saya ingin** menambah atau menonaktifkan admin, **sehingga** akses terkontrol.
- [ ] Admin baru bisa login; yang dinonaktifkan ditolak.

### US-45 ✅ Log aktivitas admin (10 poin)
**Sebagai** koordinator, **saya ingin** melihat siapa mengubah apa, **sehingga** ada jejak audit.
- [ ] Aksi admin tercatat ke log_admin dengan waktu.

### US-46 ✅ Impor produk dari CSV (15 poin)
**Sebagai** koordinator, **saya ingin** mengimpor produk dari penawaran supplier, **sehingga** tidak input satu-satu.
- [ ] Laporan hasil per baris (berhasil dan gagal).
- [ ] Baris tidak valid ditolak tanpa menghentikan baris lain.

### US-47 ✅ Atur urutan tampil (10 poin)
**Sebagai** koordinator, **saya ingin** menentukan urutan produk, **sehingga** produk unggulan di depan.
- [ ] Angka urutan mengubah urutan di /katalog.

### US-48 🟡 Varian harga per ukuran (15 poin)
**Sebagai** koordinator, **saya ingin** menambah varian dengan harga sendiri, **sehingga** satu produk punya beberapa ukuran.
- [ ] Tombol Varian di tiap produk di admin.
- [ ] Harga varian dihitung ulang di server saat pesan (belum diuji penuh).

### US-49 ✅ Halaman per kategori (10 poin)
**Sebagai** pengunjung, **saya ingin** membuka halaman satu kategori, **sehingga** saya menjelajah lebih cepat.
- [ ] /kategori/[slug] menampilkan hanya produk kategori itu; slug salah 404.

### US-50 ⏸ Asisten AI tanya jawab (15 poin)
**Sebagai** pengunjung, **saya ingin** bertanya tentang produk, **sehingga** saya dibantu memutuskan.
- [ ] Komponen TanyaAI menjawab dari data produk lewat server, dibatasi lajunya.
- [ ] Butuh GEMINI_API_KEY di Vercel dan Redeploy.

---

## C. Buying group Kulakno (sudah ada di kode)

### US-51 🟡 Akun UMKM
**Sebagai** pemilik UMKM, **saya ingin** punya akun, **sehingga** pesanan saya tercatat atas nama usaha saya.
- [ ] `/umkm/daftar` meminta nama UMKM, nama pemilik, nomor WhatsApp (9 sampai 15 digit), email, dan password 8 sampai 72 karakter.
- [ ] Email yang sudah terdaftar menampilkan "Email sudah terdaftar. Silakan login."
- [ ] Sesi UMKM terpisah dari sesi admin. Akun admin yang mencoba `/umkm/login` ditolak.
- [ ] Pendaftaran dan login dibatasi lajunya. Kolom tersembunyi `website` (honeypot) menolak bot.

### US-52 🟡 Pesan slot dan bayar DP
**Sebagai** UMKM, **saya ingin** mengambil sejumlah slot dan membayar DP, **sehingga** slot saya terkunci.
- [ ] Hanya produk aktif dengan slot tersisa yang bisa dipesan. Jumlah di atas sisa slot ditolak ("Jumlah melebihi sisa slot (N).").
- [ ] Total, DP, dan sisa COD dihitung ulang di server dari database.
- [ ] Pesanan baru berstatus `menunggu` dengan kode invoice `INV-YYYYMMDD-XXXXXXXX`.
- [ ] Halaman bayar menawarkan VA BCA, VA Mandiri, dan QRIS (semuanya **simulasi**).
- [ ] Maksimal 10 pesanan per 10 menit per akun.

### US-53 🟡 Slot atomik
**Sebagai** koordinator, **saya ingin** slot tidak bisa terjual lebih dari kuota, **sehingga** tidak ada pesanan yang tidak bisa dipenuhi.
- [ ] DP sukses memanggil `bayar_dp_sukses`. Jika sisa slot tidak cukup, pesanan menjadi `gagal` dan slot tidak berubah.
- [ ] Dua pembayaran bersamaan tidak membuat `sisa_slot` negatif.
- [ ] Memproses pesanan yang sudah final mengembalikan `sudah_final` tanpa mengubah apa pun.

### US-54 🟡 Rekap pesanan untuk admin
**Sebagai** koordinator, **saya ingin** melihat pesanan masuk, **sehingga** saya bisa menyiapkan barang.
- [ ] `/admin/pesanan` menampilkan ID UMKM, nama UMKM, pesan apa, jumlah, sumber, total, DP, sisa COD, status, dan waktu.
- [ ] Filter status: sukses, menunggu, gagal, batal, semua.
- [ ] Ekspor CSV hanya untuk admin yang login. Tanpa login mendapat status 401.
- [ ] Ada catatan bahwa pelunasan COD terjadi di luar aplikasi.

### US-55 🟡 Bill DP dan pemisahan sesi
**Sebagai** UMKM, **saya ingin** bill yang bisa dicetak, **sehingga** ada bukti DP.
- [ ] `/umkm/bill/[id]` dan `/umkm/bayar/[id]` hanya terbuka untuk pemilik pesanan (difilter `umkm_id`).
- [ ] Pesanan UMKM lain tidak bisa dibuka lewat ID.
- [ ] Bill memuat rincian DP dan sisa COD, dan tombol cetak.

---

## D. Tahap lanjutan (belum dibuat)

### US-56 ⬜ Kalkulator HPP privat
**Sebagai** pemilik UMKM, **saya ingin** menghitung HPP per porsi, **sehingga** saya tahu margin sebenarnya.
- [ ] Halaman `/hpp` terbuka tanpa login. Input: nama produk, jumlah porsi per resep, harga jual per porsi, dan daftar bahan (nama, takaran, satuan, harga eceran per satuan).
- [ ] Menampilkan HPP per porsi, margin (%), dan total biaya bahan secara langsung saat mengetik.
- [ ] Porsi 0, harga jual 0, dan input kosong tidak menghasilkan `NaN` atau `Infinity`; muncul pesan yang jelas.
- [ ] Perhitungan berjalan di browser. Tidak ada permintaan jaringan yang membawa data resep (cek tab Network).
- [ ] Tersedia catatan: tenaga kerja dan operasional belum dihitung.

### US-57 ⬜ Ajakan patungan di kalkulator
**Sebagai** pemilik UMKM, **saya ingin** tahu berapa hemat bila ikut patungan, **sehingga** saya terdorong mengambil slot.
- [ ] Bahan yang namanya atau pilihannya cocok dengan produk aktif (yang punya `isi_per_slot` dan satuan sama) memunculkan kotak: "Beli N kg lewat patungan: Rp X/kg, lebih murah Rp Y dari harga eceran. Sisa slot: Z."
- [ ] Angka X dan Y dihitung dari data produk. Tidak ada angka tetap di kode.
- [ ] HPP ditampilkan dua versi: harga yang diketik pengguna dan harga patungan. Selisih per porsi tampil.
- [ ] Tombol "Lihat slot" menuju halaman produk. Bahan tanpa produk cocok tidak menampilkan kotak.
- [ ] Hanya data produk publik yang dibaca. Resep tidak dikirim ke server.

### US-58 ⬜ Satuan dan isi per slot
**Sebagai** koordinator, **saya ingin** mengisi satuan dan isi per slot, **sehingga** harga per kg/liter/butir bisa dihitung.
- [ ] Form produk punya pilihan satuan (kg, liter, butir, pcs) dan isi per slot (angka lebih dari 0).
- [ ] Validasi di server menolak isi per slot nol atau negatif.
- [ ] Kartu dan detail produk menampilkan "Rp X / kg" bila `isi_per_slot` terisi.
- [ ] Produk lama tanpa `isi_per_slot` tetap tampil normal.
- [ ] Kategori "Telur & Susu" dan "Sayur & Buah" tersedia (dari `supabase/05-ratelimit-hpp.sql`).

### US-59 ⬜ Pembatas laju bersama
**Sebagai** koordinator, **saya ingin** batas percobaan berlaku untuk semua instance, **sehingga** serangan tebak password tidak lolos di Vercel.
- [ ] `supabase/05-ratelimit-hpp.sql` sudah dijalankan; `rpc("cek_rate_limit")` tidak error.
- [ ] Login UMKM, pendaftaran, pesanan, ulasan, tanya AI, dan klik memakai `batasiDb`.
- [ ] Percobaan melewati batas mendapat pesan "Terlalu banyak…" (klik: status 429).
- [ ] Jika database gagal, aplikasi tetap berjalan dengan cadangan di memori.

---

## E. Daftar keamanan

Nomor K mengikuti komentar kode. K-07, K-08, K-11, K-12, dan K-13 dipakai di komentar dengan arti yang
bercampur, jadi tidak didefinisikan ulang di sini.

| Kode | Kontrol | Cara cek |
| :--- | :--- | :--- |
| K-01 | Kunci rahasia tidak masuk ke browser | `node scripts/cek-keamanan.mjs`; cari nilai kunci di `.next/static` (jangan cetak nilainya) |
| K-02 | `/admin` dan `/umkm` dikunci di `proxy.js` | Buka tanpa login di jendela penyamaran |
| K-03 | Aksi server mengecek sesi | Panggil aksi admin dengan akun UMKM, harus ditolak |
| K-04 | RLS aktif, tabel sensitif tanpa policy | Kueri `pesanan_po` dengan kunci publik, harus kosong atau ditolak |
| K-05 | Validasi input di server | Kirim form dengan data tidak valid |
| K-06 | Header keamanan dan CSP | Periksa respons di tab Network |
| K-09 | Pembatas laju | Ulangi login salah lebih dari batas |
| K-10 | Slot tidak boleh minus | Pesan dua kali melebihi sisa slot |

Uji ketahanan yang diulang tiap rilis:

| Kode | Serangan | Hasil yang diharapkan |
| :--- | :--- | :--- |
| SEC-A | UMKM A membuka `/umkm/bill/<id pesanan UMKM B>` | Dialihkan ke `/umkm`, tidak ada data |
| SEC-B | Akun UMKM mencoba `/admin` | Dialihkan ke `/admin/login` |
| SEC-C | Mengubah harga atau jumlah di form sebelum kirim | Server memakai harga dari database |
| SEC-D | Cookie sesi diubah lewat DevTools | Sesi ditolak, kembali ke halaman login |
| SEC-E | Klien memanggil `rpc("cek_rate_limit")` atau `bayar_dp_sukses` dengan kunci publik | Ditolak (hanya service role) |
