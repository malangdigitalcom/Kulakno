# PRD: Kulakno

**Buying group bahan baku dan kemasan untuk UMKM Malang Raya**

Dokumen terkait: [user-stories.md](user-stories.md) · [rancangan-teknis.md](rancangan-teknis.md) · [schema.sql](schema.sql) · [AGENTS.md](AGENTS.md) · [DESIGN.md](DESIGN.md)

> Status: draf rapi dari kode yang sudah ada di repo (dibaca pada commit `e5820da`) ditambah usulan tahap lanjutan.
> Bagian bertanda **belum dikonfirmasi** harus diisi dari wawancara pemilik. Jangan mengarang isinya.

## 1. Ringkasan

Kulakno membantu kafe, warkop, restoran, rumah makan, dan katering kecil membeli bahan baku
dalam jumlah kecil dengan harga grosir. Koordinator Kulakno (admin, dalam kasus ini pengepul)
mengumpulkan bahan dari sumbernya dan membuka **slot**. Tiap UMKM mengambil sejumlah slot,
membayar **DP** di aplikasi, lalu melunasi sisanya saat barang diterima (**COD**) di luar aplikasi.

Petani atau pemasok tidak punya akun dan tidak mengisi data. Koordinator yang menginput
produk dan mencatat nama sumbernya di kolom `supplier`.

## 2. Usaha dan pengguna

| Pihak | Peran dalam aplikasi | Kebutuhan |
| :--- | :--- | :--- |
| Pengunjung | tanpa akun | Melihat katalog, harga grosir, sisa slot; memesan lewat WhatsApp |
| UMKM (kafe, warkop, resto, katering) | akun UMKM (`/umkm`) | Mengambil slot kecil dengan harga grosir, bayar DP, mencetak bill, menghitung HPP |
| Koordinator / pengepul | admin (`/admin`) | Mengelola produk, slot, pesanan, ulasan, banner, dan akun admin |
| Petani / pemasok | tidak punya akun | Hanya dicatat sebagai nama sumber pada produk |

Profil usaha pengepul (nama, lokasi, jenis hasil bumi, jumlah mitra): **belum dikonfirmasi**.

## 3. Masalah

Hipotesis dari ide awal, **belum dibuktikan oleh wawancara**:

1. UMKM kecil membeli eceran, sehingga bahan baku lebih mahal daripada harga grosir.
2. Tengkulak atau perantara selalu ada di tengah, sehingga selisih harga tidak sampai ke pembeli kecil.
3. Pemilik usaha belum tahu HPP sebenarnya, sehingga ragu menurunkan harga atau mengambil pesanan besar.

Yang harus dikonfirmasi dari wawancara: seberapa sering UMKM membeli bahan tertentu, berapa banyak per
pembelian, berapa harga yang dibayar sekarang, apa kerugiannya, dan apakah mereka mau patungan.
Rumuskan **satu masalah utama** dengan contoh kejadian terakhir.

## 4. Tujuan dan indikator

| Tujuan | Indikator (target belum ditetapkan, isi setelah wawancara) |
| :--- | :--- |
| UMKM mendapat harga grosir walau membeli sedikit | Selisih harga eceran dan harga slot yang tampil per produk |
| Slot terisi tanpa kelebihan penjualan | Tidak pernah ada `sisa_slot` negatif |
| Pemilik tahu HPP per porsi | Jumlah perhitungan HPP yang diselesaikan |
| Pesanan tertata untuk koordinator | Pesanan DP sukses terlihat di admin dan bisa diekspor CSV |

## 5. Lingkup

### 5.1 Sudah ada di kode (dibaca dari repo, belum dijalankan ulang)

| Fitur | Story |
| :--- | :--- |
| Katalog, detail produk, kategori, pencarian, urutan, paginasi | US-01, US-02, US-11, US-15, US-16 |
| Pesan lewat WhatsApp dengan pesan otomatis dan keranjang | US-03, US-12, US-21 |
| Login admin, ganti password, penguncian `/admin` | US-04, US-05, US-06 |
| Kelola produk, foto, varian, urutan, aktif/nonaktif, impor CSV | US-29, US-32, US-34, US-46, US-47, US-48 |
| Deskripsi produk dibuat AI (admin) dan tanya-jawab produk (publik) | US-14, US-50 |
| PWA, mode gelap, favorit, perbandingan dua produk | US-13, US-25 |
| Ulasan dengan moderasi, banner, pengaturan toko, log admin, klik WA | US-36 s.d. US-45 |
| Akun UMKM, pesan slot, bayar DP (simulasi), bill, rekap admin | US-51, US-52, US-53, US-54, US-55 |

### 5.2 Usulan tahap lanjutan

| Fitur | Story |
| :--- | :--- |
| Kalkulator HPP privat dan kotak ajakan patungan | US-56, US-57 |
| Satuan dan isi per slot pada produk, harga per kg/liter/butir | US-58 |
| Pembatas laju bersama semua instance | US-59 |

### 5.3 Ditunda

Marketplace banyak penjual, akun petani/pemasok, kurir dan pelacakan pengiriman, pelunasan
di aplikasi, akuntansi, dan beberapa gelombang patungan per produk.

## 6. Alur utama

1. UMKM membuka `/` atau `/katalog`, melihat produk, harga grosir, harga normal (dicoret), dan sisa slot.
2. UMKM mendaftar di `/umkm/daftar`, lalu memilih jumlah slot di halaman produk.
3. Server membuat pesanan berstatus `menunggu` dan menghitung ulang total, DP, dan sisa COD.
4. UMKM membayar DP (simulasi). Fungsi `bayar_dp_sukses` mengurangi slot secara atomik. Jika slot
   tidak cukup, pesanan menjadi `gagal`.
5. Bill DP terbit dan bisa dicetak. Sisa dilunasi COD saat serah-terima.
6. Admin melihat pesanan di `/admin/pesanan`, memfilter status, dan mengekspor CSV.
7. Pemilik usaha membuka kalkulator HPP, memasukkan bahan, dan melihat HPP per porsi serta
   penghematan bila ikut patungan (US-56, US-57).

## 7. Aturan bisnis

### 7.1 Slot, DP, dan status

* Harga per slot adalah `produk.harga`. `harga_normal` adalah harga eceran pembanding.
* `total = harga satuan × jumlah`. `DP = ceil(total × dp_persen / 100)`, `sisa COD = total − DP`.
* `dp_persen` 10 sampai 100, bawaan 30.
* Jumlah bilangan bulat minimal 1 dan tidak boleh melebihi `sisa_slot`.
* Status DP: `menunggu` → `sukses` | `gagal` | `batal`. Pesanan yang sudah final tidak diproses ulang.
* Slot berkurang hanya saat DP `sukses`, lewat `bayar_dp_sukses`.
* Pelunasan COD berada di luar aplikasi dan tidak dicatat.

### 7.2 Harga per satuan dan HPP (tahap lanjutan)

* `harga per satuan = harga / isi_per_slot`, eceran `= harga_normal / isi_per_slot`.
* `biaya bahan = takaran × harga per satuan bahan`.
* `HPP per porsi = total biaya bahan ÷ jumlah porsi per resep`.
* `margin (%) = (harga jual − HPP) ÷ harga jual × 100`.
* Fase ini hanya menghitung bahan baku. Tenaga kerja dan operasional belum dihitung.
* Kotak ajakan hanya muncul bila bahan cocok dengan produk aktif Kulakno yang punya `isi_per_slot`
  dan satuan yang sama. Angka dihitung dari data produk, bukan teks tetap.

Contoh teks ajakan (angka hanya **contoh ilustrasi**, ganti dengan harga nyata dari pengepul):
"Butuh 10 kg telur sebulan? Lewat patungan Kulakno harganya Rp X per kg, lebih murah Rp Y dari harga eceran."

### 7.3 Data produk yang perlu disiapkan

Per produk: nama, kategori, harga slot, harga normal, satuan, isi per slot, total slot, sisa slot,
persen DP, sumber (`supplier`), foto, deskripsi. Contoh jenis hasil bumi dan harga sebenarnya:
**belum dikonfirmasi**. Aplikasi tidak memuat data harga contoh untuk telur, susu, atau sayur.

## 8. Keamanan

Ringkasan, detail ada di [AGENTS.md](AGENTS.md) dan [user-stories.md](user-stories.md):

* Dua sesi terpisah (admin dan UMKM), dikunci di `proxy.js` dan dicek ulang di setiap aksi server.
* Rahasia hanya di server. RLS aktif. Harga dan DP dihitung ulang di server.
* Slot atomik dan tidak bisa minus. Input divalidasi dan dibatasi lajunya.
* Perhitungan HPP UMKM tidak dikirim ke server.

## 9. Kesesuaian dengan batasan program (perlu ditinjau mentor)

Batas program: aplikasi katalog untuk **satu UMKM**, tanpa marketplace banyak penjual atau banyak peran.

* **Sesuai:** katalog, detail, WhatsApp, pembayaran (DP simulasi), login dan ganti password, pengelolaan
  produk, pencarian, kategori, unggah foto, AI deskripsi, PWA. Pemasok tidak punya akun, jadi bukan marketplace.
* **Penyesuaian ringan (maksimal dua):** (1) akun UMKM dengan pesan slot dan DP, (2) kalkulator HPP.
* **Di luar daftar program:** ulasan, banner, impor CSV, favorit, perbandingan, log admin, ekspor CSV.
  Fitur ini sudah ada di kode. Tanyakan ke mentor apakah dihitung sebagai bonus atau perlu disederhanakan.
* Dua peran (admin dan UMKM) mungkin dianggap "banyak peran". Perlu konfirmasi.

## 10. Risiko dan hal yang masih perlu dikonfirmasi

| Hal | Status |
| :--- | :--- |
| Hasil wawancara pemilik, masalah utama, bukti kejadian | belum dikonfirmasi |
| Jenis bahan, satuan, harga grosir dan eceran nyata | belum dikonfirmasi |
| Nomor WhatsApp, alamat, jam buka (kode masih berisi placeholder dan alamat Semarang) | harus diganti |
| Apakah payment gateway nyata dipakai atau tetap simulasi | belum diputuskan |
| Tombol "sukses" DP saat ini bisa ditekan pemilik pesanan sendiri (simulasi) | harus diganti notifikasi gateway terverifikasi sebelum produksi |
| Penghitung laju selain login admin masih di memori per instance | diperbaiki di US-59 |
| Ulasan tampil langsung sebelum dimoderasi | pertimbangkan moderasi dulu |
| Kemitraan dengan pemasok (siapa yang menjamin kualitas dan stok) | belum dikonfirmasi |
