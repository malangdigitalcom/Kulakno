# DESIGN — Kulakno

Aturan tampilan untuk AI Agent dan pengembang. Tampilan harus **bersih, tepercaya, dan nyaman di HP**.
Sumber arah: PRD (biru tua untuk kepercayaan, aksen perunggu/emas hangat untuk nilai hemat dan UMKM).

## Prinsip

1. **Mobile-first.** Rancang untuk lebar 360–390 px dulu, lalu lebarkan. Tidak boleh ada gulir horizontal pada halaman.
2. **Angka adalah bintangnya.** Harga patungan, sisa kuota, dan tanggal tutup harus paling mudah terbaca di setiap kartu.
3. **Satu aksi utama per layar.** Di katalog: buka detail. Di detail: pesan lewat WhatsApp. Di admin: simpan.
4. **Jujur soal status.** Paket penuh atau ditutup harus terlihat jelas, bukan disembunyikan.
5. **Tanpa kejutan.** Pakai komponen dan token yang sama di semua halaman. Jangan menambah warna atau font baru.

## Token warna

Tulis sebagai token Tailwind 4 di `app/globals.css`. Pakai nama token, jangan kode hex langsung di komponen.

```css
@theme {
  --color-primer-900: #0B2D4D;  /* teks judul di atas terang, hover tombol */
  --color-primer-700: #103E68;  /* warna utama: tombol, tautan, header */
  --color-primer-100: #E3ECF5;  /* latar lembut, badge info */

  --color-perunggu-600: #9B7855; /* aksen: garis, bar kuota hampir penuh, ikon (BUKAN teks kecil) */
  --color-perunggu-800: #7A5A3A; /* aksen untuk teks (kontras 6:1 di atas putih) */
  --color-perunggu-100: #F6EEE4; /* latar sorotan hemat */

  --color-kertas: #F4F7FA;       /* latar halaman */
  --color-putih: #FFFFFF;        /* latar kartu */
  --color-garis: #CBD5E1;        /* border */
  --color-jejak: #E2E8F0;        /* latar progress bar */
  --color-teks: #1E293B;         /* teks utama */
  --color-teks-redup: #475569;   /* teks sekunder */

  --color-sukses-700: #1F7A4D;   --color-sukses-100: #E4F4EC;
  --color-waspada-700: #8A5A00;  --color-waspada-100: #FFF4D6;
  --color-bahaya-700: #B42318;   --color-bahaya-100: #FDECEA;
}
```

Aturan pakai:
- Perunggu `600` **tidak** dipakai untuk teks kecil karena kontrasnya di bawah 4,5:1. Untuk teks aksen pakai `perunggu-800`.
- Satu warna aksen saja (perunggu). Biru untuk aksi, perunggu untuk "hemat" dan sorotan.
- Tidak ada mode gelap di MVP.

## Tipografi

- Font: **Plus Jakarta Sans** via `next/font/google` (bobot 400, 500, 700, 800). Fallback `system-ui, sans-serif`.
- Satu keluarga font untuk semuanya.

| Peran | Ukuran | Bobot |
|---|---|---|
| Judul halaman | 24 px (naik ke 30 px di ≥768 px) | 800 |
| Judul kartu / bagian | 18 px | 700 |
| Teks isi | 16 px, tinggi baris 1,5 | 400 |
| Teks sekunder | 14 px | 400, warna `teks-redup` |
| Label, badge | 12–13 px | 500–700 |
| Harga patungan | 22 px | 800, warna `primer-700` |

- Jangan memakai ukuran teks isi di bawah 14 px.
- Angka harga memakai `font-variant-numeric: tabular-nums`.

## Bentuk dan jarak

- Jarak mengikuti kelipatan 4 px. Padding halaman 16 px di HP, 24 px di ≥768 px. Lebar konten maksimal 1120 px, di tengah.
- Sudut: kartu 12 px, tombol dan input 10 px, badge penuh bulat.
- Kartu: latar putih, border 1 px `garis`, **tanpa bayangan tebal** (boleh bayangan sangat tipis saat hover di desktop).
- Area sentuh minimal **44 × 44 px** untuk semua tombol dan tautan penting.

## Tata letak halaman

| Halaman | Susunan |
|---|---|
| Katalog `/` | Header (nama Kulakno), kolom pencarian, filter (kategori, status, reset), grid kartu 1 kolom (HP), 2 kolom (≥640 px), 3 kolom (≥1024 px), paginasi di bawah |
| Detail `/produk/[id]` | Tombol kembali, foto, judul, harga, bar kuota, kalkulator, tombol WhatsApp, deskripsi. Di HP tombol WhatsApp menempel di bawah layar |
| Admin | Bilah atas dengan nama, tautan Produk dan Password, tombol Keluar. Isi satu kolom di HP, tabel di desktop |
| Login admin | Kartu di tengah, satu kolom |

## Komponen

**Tombol**
- Utama: latar `primer-700`, teks putih, hover `primer-900`. Satu per layar.
- Sekunder: latar putih, border `primer-700`, teks `primer-700`.
- Bahaya (hapus): latar `bahaya-700`, teks putih. Selalu lewat dialog konfirmasi.
- Nonaktif: latar `jejak`, teks `teks-redup`, kursor tidak boleh diklik, label menjelaskan alasannya (mis. "Kuota Penuh / PO Ditutup").
- Tombol WhatsApp memakai gaya utama dengan label "Pesan via WhatsApp". Jangan memakai warna hijau merek WhatsApp.

**Kartu produk (`KartuProduk`)**
Urutan dari atas: foto rasio 4:3, badge kategori dan badge status PO, nama produk (maksimal 2 baris), satuan porsi, harga patungan besar, harga eceran dicoret berwarna `teks-redup`, bar kuota dengan teks `14 / 20 porsi`, tanggal tutup PO ("Tutup 12 Des"). Seluruh kartu bisa diklik ke detail.

**Bar kuota (`BarKuota`)**
- Latar `jejak`, isian `primer-700`, tinggi 10 px, sudut bulat.
- Terisi ≥ 80%: isian berubah `perunggu-600` dan teks "Hampir penuh".
- Teks angka selalu ada (bar bukan satu-satunya penanda).

**Badge status PO**

| Status | Latar | Teks | Label |
|---|---|---|---|
| dibuka | `sukses-100` | `sukses-700` | Dibuka |
| penuh | `waspada-100` | `waspada-700` | Kuota penuh |
| ditutup | `jejak` | `teks-redup` | PO ditutup |

**Kalkulator (`KalkulatorPesan`)**
- Baris: tombol (−), angka, tombol (+), masing-masing 48 px.
- Di bawahnya dua baris ringkasan: **Total patungan** (tebal) dan **Estimasi hemat** (latar `perunggu-100`, teks `perunggu-800`, hanya tampil jika ada harga eceran).
- Saat batas sisa kuota tercapai, (+) nonaktif dan muncul keterangan "Maksimal sisa kuota".

**Form dan input**
- Label di atas input, selalu terlihat (bukan hanya placeholder).
- Input tinggi 44 px, border `garis`, fokus: cincin 2 px `primer-700`.
- Pesan galat di bawah kolom, warna `bahaya-700`, dengan teks yang menjelaskan cara memperbaiki.

**Tabel admin**
Di HP tiap produk jadi kartu bertumpuk (kode, nama, kuota, status, aksi). Di ≥768 px jadi tabel. Kolom "Catatan internal supplier" diberi penanda kecil "Privat" supaya tidak salah dibagikan lewat tangkapan layar.

**Kontrol kuota admin**
Tombol (−) dan (+) besar, di antaranya kolom angka yang bisa diketik. Perubahan tersimpan lewat tombol "Simpan kuota" dan memunculkan konfirmasi singkat.

**Dialog konfirmasi**
Judul menyebut nama produk. Dua tombol: "Batal" (sekunder) dan "Hapus" (bahaya). Fokus awal di "Batal".

**Status sistem**
- Memuat: skeleton kartu dengan bentuk yang sama seperti kartu asli.
- Kosong: ikon sederhana, judul "Belum ada paket patungan tersedia", teks pendek, dan tombol reset filter bila ada filter aktif.
- Gagal: judul "Gagal memuat data", teks "Periksa koneksi Anda, lalu coba lagi.", tombol "Muat ulang".
- Offline: halaman `/offline` dengan pesan "Tidak ada koneksi".

## Identitas

- Nama tampil: **Kulakno**, ditulis tebal dengan warna `primer-700`. Tidak ada gambar logo di MVP.
- Ikon PWA: latar `primer-700`, huruf "K" putih tebal, titik kecil `perunggu-600`. Ukuran 192 dan 512 px, dengan area aman 10%.
- Warna tema PWA: `primer-700`. Warna latar splash: `kertas`.
- **Jangan menampilkan logo, nama, atau kontak supplier di mana pun.** Pembeli hanya melihat merek Kulakno dan kode produk (`GB-001`).

## Foto produk

- Rasio 4:3, `object-fit: cover`. Jika `foto_url` kosong, tampilkan kotak `primer-100` dengan ikon kotak sederhana.
- Atribut `alt` berisi nama produk.
- Gunakan `next/image` dengan ukuran yang ditentukan agar tidak melompat saat memuat.

## Gerak

- Transisi singkat 150–200 ms untuk hover, fokus, dan perubahan lebar bar kuota.
- Hormati `prefers-reduced-motion`: matikan animasi non-esensial.
- Tidak ada animasi dekoratif berulang.

## Aksesibilitas

- Kontras teks minimal 4,5:1 (token di atas sudah memenuhi bila dipakai sesuai aturan).
- Status tidak hanya dibedakan warna: selalu ada teks label.
- Semua kontrol bisa dioperasikan dengan keyboard dan punya indikator fokus terlihat.
- Tombol ikon wajib punya `aria-label`. Bar kuota memakai `role="progressbar"` dengan `aria-valuenow`, `aria-valuemin`, dan `aria-valuemax`.
- Bahasa dokumen: `lang="id"`.

## Nada bahasa

Bahasa Indonesia sehari-hari yang sopan, singkat, dan jelas. Hindari istilah teknis yang tidak perlu.

| Konteks | Contoh |
|---|---|
| Tombol utama | "Pesan via WhatsApp", "Simpan", "Muat ulang" |
| Status | "Dibuka", "Kuota penuh", "PO ditutup" |
| Kuota | "14 / 20 porsi", "Sisa 6 porsi" |
| Hemat | "Estimasi hemat Rp18.000" |
| Galat | "Harga tidak boleh negatif", "Foto harus berformat JPEG, PNG, atau WebP" |
| Login gagal | "Email atau password tidak sesuai" (tanpa menyebut mana yang salah) |
| Sesi habis | "Sesi Anda berakhir. Silakan masuk lagi." |

Format angka: Rupiah tanpa desimal dengan titik pemisah ribuan (`Rp12.500`). Tanggal singkat: "12 Des 2026".

## Larangan

- Jangan menambah font, warna, atau pustaka UI baru tanpa diminta.
- Jangan memakai bayangan tebal, gradien mencolok, atau animasi dekoratif.
- Jangan menampilkan data supplier atau catatan internal di antarmuka publik.
- Jangan membuat halaman yang butuh gulir horizontal di lebar 360 px.
- Jangan mengandalkan warna saja untuk menyampaikan status.
