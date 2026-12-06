# DESIGN: Kulakno

Panduan tampilan untuk Agent dan manusia. Bagian 1 sampai 7 dirangkum dan dicocokkan dengan kode repo (commit `e5820da`: `app/globals.css`, `app/layout.js`, `app/page.js`, `components/*`). Bagian 8 adalah rancangan halaman baru yang **belum ada** di repo.
Dokumen terkait: [AGENTS.md](AGENTS.md) · [PRD.md](PRD.md) · [user-stories.md](user-stories.md)

> **Pembaruan tampilan (gaya LokalHPP).** Palet `gray-*` dan `emerald-*` kini dipetakan ulang di `app/globals.css` (`@theme`) ke `stone-*` dan emerald tua (`emerald-600` tampil sebagai `emerald-800`, `emerald-700` sebagai `emerald-900`), jadi nama kelas di komponen tidak berubah. Font: DM Sans (isi), Plus Jakarta Sans (judul, `font-display`), JetBrains Mono (harga/angka, `font-mono`), dimuat lewat `next/font` (di-host sendiri, CSP tidak berubah). Ikon: tanpa emoji; pakai komponen `components/Ikon.jsx` (SVG garis, `<Ikon nama="keranjang" />`, rating lewat `<Bintang n={..} />`), jadi aturan "ikon = emoji" di bawah sudah digantikan. Latar `#F9F8F6`, kartu `rounded-xl border border-gray-200` tanpa bayangan, header menempel dengan blur (`.header-kaca`), beranda memakai foto di `public/images/`. Bagian 2 dan 3 di bawah yang menyebut warna/font lama dan gradasi hero sudah digantikan oleh catatan ini.

**Aturan utama:** ikuti pola yang sudah ada. Jangan menambah pustaka UI atau gaya baru. Hanya utilitas Tailwind (v4) dan kelas di `app/globals.css`.

## 1. Gaya dan nada

* Bersih, ramah, seperti toko grosir online. Bahasa Indonesia sehari-hari, ringkas, tanpa istilah teknis.
* Harga selalu memakai `rupiah()` dari `lib/format`. Jangan menulis format uang sendiri.
* Mobile-first. Semua halaman harus rapi di lebar 375 px tanpa geser samping.

## 2. Warna

| Peran | Kelas Tailwind | Catatan |
| :--- | :--- | :--- |
| Aksi utama, harga, tautan penting | `emerald-600` / `emerald-700` | Tombol utama `bg-emerald-600 hover:bg-emerald-700 text-white` |
| Tombol WhatsApp dan Bantuan CS | `green-600` / `green-700` | WhatsApp isi hijau `bg-green-600`; CS bingkai `border-green-600 text-green-700 hover:bg-green-50`. Sengaja beda dari emerald |
| Tombol sekunder | `border-emerald-600 text-emerald-700` | Contoh: "Tambah ke keranjang" |
| Hero beranda | gradasi `from-emerald-600 via-emerald-700 to-teal-900` | Tombol CTA hero `bg-amber-400 text-emerald-950`, tombol kedua bingkai putih |
| Warna tema browser | `#047857` | `viewport.themeColor` di `app/layout.js` |
| Fallback foto | `bg-emerald-50` + ikon 📦 | `components/Foto.jsx` |
| Latar halaman | `#f9fafb` (body) | Mode gelap `#0b1220` |
| Kartu | `bg-white border border-gray-200` | Mode gelap otomatis lewat `.dark` |
| Teks utama | `text-gray-900` | |
| Teks pendukung | `text-gray-500` / `text-gray-600` | |
| Harga normal dicoret | `text-gray-400 line-through` | |
| Badge promo | `bg-amber-500 text-white` | Baru, Terlaris, Hemat Grosir |
| Habis / bahaya / error | `red-600`, `bg-red-50`, `text-red-700` | |
| Berhasil | `green-50`, `text-green-700` | |
| Info lembut | `bg-emerald-50` | Dipakai untuk kotak ajakan patungan |

Jangan memakai warna di luar daftar ini tanpa alasan kuat.

## 3. Tipografi dan jarak

* Font sistem (`ui-sans-serif, system-ui, ...`). Jangan memuat font eksternal.
* Judul kartu `font-semibold`, harga `font-bold text-emerald-700`, keterangan `text-xs text-gray-500`.
* Lebar isi `mx-auto max-w-6xl px-4`. Jarak antar blok `space-y-*` atau `gap-*`.

## 4. Komponen

* **Kartu produk:** `rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md`. **Panel** (pesan, kotak info): `rounded-xl border bg-white p-4`. Blok beranda lebih besar: `rounded-2xl` (kartu) dan `rounded-3xl` (hero dan ajakan akhir).
* **Grid produk:** `grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4`. Isi halaman: `<main className="mx-auto max-w-6xl px-4 py-6">`, `body` `min-h-screen pb-16` (ruang untuk bar Bandingkan).
* **Ikon:** emoji (📦 🛒 💬 🔍 🌾 🌙 ☀️), tidak ada pustaka ikon. Jangan menambahkannya.
* **Isi kartu produk:** foto `h-40`, badge kiri atas, tombol favorit kanan atas, label "Habis / Slot Penuh" merah bila `sisa_slot <= 0`, harga `Rp X / slot` dengan harga normal dicoret.
* **Tombol:** besar (aksi di halaman) `rounded-lg px-5 py-3 font-semibold`; beranda `rounded-xl px-6 py-3 font-bold`; kecil di header `rounded bg-emerald-600 px-3 py-1`. Stepper jumlah `h-9 w-9 rounded border`. Warna lihat bagian 2.
* **Input:** `rounded border px-2 py-1` (angka) atau `rounded-lg border px-3 py-2` (pilihan penuh lebar), label membungkus kolom (`<label className="block text-sm font-medium">`).
* **Panel habis:** `rounded-xl border border-red-200 bg-red-50 p-4`, judul `font-semibold text-red-700`.
* **Header:** logo `text-xl font-bold text-emerald-700`, navigasi kanan (Katalog, Favorit, Tentang, Masuk UMKM atau nama UMKM, Bantuan CS, Keranjang, tema). Panel admin memakai header ringkas.
* **Form:** error berwarna merah (`text-red-600`/`text-red-700`), pesan berhasil hijau (`text-green-700`) atau `text-emerald-700` dengan `role="status"`.
* **Kosong dan gagal:** selalu ada teks jelas (contoh "Belum ada produk kulakan yang dibuka."), bukan layar kosong.
* **Memuat dan 404:** skeleton memakai kelas `.skeleton` dalam grid yang menyerupai katalog (`app/loading.js`). Halaman 404: emoji 🔍, judul, satu kalimat, tombol "Kembali ke beranda Kulakno" (`app/not-found.js`).

## 5. Mode gelap (US-25)

Dikendalikan kelas `.dark` pada `<html>` (lihat `app/globals.css`). Tombol tema berteks "🌙 Gelap" / "☀️ Terang"; pilihan disimpan di `localStorage` kunci `kulakno:tema`, dan skrip awal di `app/layout.js` (lewat `next/script`) mencegah kedip. Pakai kelas Tailwind yang sudah dipetakan di sana
(`bg-white`, `bg-gray-50`, `bg-emerald-50`, `text-gray-*`, `text-emerald-700`, `border-gray-200`, dll).
Bila perlu warna baru, tambahkan pemetaan `.dark` di `globals.css`, jangan menulis warna tetap di komponen. Kontras teks harus tetap terbaca.

## 6. Aksesibilitas dan perilaku

Yang sudah ada di kode: `aria-label` pada tombol tema dan input jumlah, `alt` pada foto, `role="status"` pada pesan singkat, tautan WhatsApp `target="_blank" rel="noopener noreferrer"`. Sisanya adalah **aturan untuk fitur baru** (belum tentu sudah dipakai di semua halaman lama):

* Tombol dan tautan punya teks jelas, bukan hanya emoji. Gambar punya `alt`.
* Area sentuh minimal nyaman di HP. Fokus keyboard tidak dihilangkan.
* Fitur baru yang mengirim data sebaiknya menonaktifkan tombol saat memproses agar tidak terkirim dua kali (belum terlihat di `OrderPanel`).
* Tautan eksternal selalu dibuka di tab baru dengan `rel="noopener noreferrer"`.

## 7. Satuan dan harga per satuan (US-58)

* Di bawah harga per slot, bila `isi_per_slot` terisi, tampilkan satu baris kecil: `Rp X / kg` (teks `text-xs text-gray-500`).
  `X = harga / isi_per_slot`, satuan mengikuti kolom `satuan` (kg, liter, butir, pcs).
* Produk tanpa `isi_per_slot` tampil seperti sebelumnya, tanpa baris tambahan.
* Pembulatan ke rupiah penuh dengan `rupiah()`.

## 8. Halaman baru: Kalkulator HPP (US-56, US-57)

Rute `/hpp`, publik, tanpa login. Satu kolom di HP, dua kolom (form dan hasil) mulai layar `md`.

**Susunan:**

1. Judul "Kalkulator HPP" dan satu kalimat pengantar.
2. Kartu **Resep**: nama produk, jumlah porsi per resep, harga jual per porsi.
3. Kartu **Bahan**: daftar baris (nama, takaran, satuan, harga eceran per satuan), tombol "Tambah bahan" dan tombol hapus per baris. Baris bahan boleh punya pilihan "Ambil dari Kulakno" (US-57).
4. Kartu **Hasil** (tampil langsung saat mengetik): total biaya bahan, HPP per porsi, margin (%). Margin negatif diberi warna merah.
5. Catatan tetap di bagian bawah, teks kecil:
   * "Resep tidak dikirim ke server."
   * "Tenaga kerja dan operasional belum dihitung."

**Kotak ajakan patungan (US-57):**

* Latar `bg-emerald-50`, bingkai `border-emerald-200`, `rounded-xl p-3`.
* Teks: "Beli [takaran] [satuan] lewat patungan: Rp X per [satuan], lebih murah Rp Y dari harga eceran. Sisa slot: Z."
* Tombol "Lihat slot" (utama) menuju `/produk/[id]`.
* Bila harga normal kosong, jangan tampilkan perbandingan. Bila satuan berbeda atau sisa slot 0, tampilkan penjelasan singkat berwarna abu, bukan kotak ajakan.
* HPP ditampilkan dua versi (harga yang diketik dan harga patungan) beserta selisih per porsi.

**Keadaan khusus:**

* Porsi 0, harga jual 0, atau isian bukan angka: tampilkan pesan jelas ("Isi jumlah porsi lebih dari 0"), jangan `NaN` atau `Infinity`.
* Tautan "Hitung HPP" ditambahkan di `components/Header.jsx` (navigasi publik, bukan header admin).
* Mode gelap dan lebar 375 px harus lolos tanpa geser samping.
