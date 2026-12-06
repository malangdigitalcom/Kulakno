# DESIGN: Kulakno

Panduan tampilan untuk Agent dan manusia. Gaya sekarang: **modern, bersih, terang-hangat (terinspirasi LokalHPP)**. Dokumen ini menggantikan versi lama (gradasi hero, emoji, bayangan, font sistem).
Dokumen terkait: [AGENTS.md](AGENTS.md) · [PRD.md](docs/PRD.md) · [user-stories.md](docs/user-stories.md)

**Aturan utama:** ikuti pola yang sudah ada. Hanya utilitas Tailwind v4, kelas di `app/globals.css`, dan `components/Ikon.jsx`. Jangan menambah pustaka UI, pustaka ikon, atau font eksternal baru.

## 0. Prompt siap tempel untuk Agent

```text
Kamu mengerjakan Kulakno (Next.js 16 App Router, Tailwind v4, Supabase, bahasa Indonesia).
Baca AGENTS.md dan DESIGN.md dulu. Ikuti DESIGN.md persis untuk semua tampilan baru:
- Gaya modern, bersih, hangat: latar #F9F8F6, kartu putih "rounded-xl border border-gray-200" tanpa bayangan,
  aksi utama emerald tua (tulis bg-emerald-600 / text-emerald-700 seperti biasa; globals.css memetakannya).
- Judul pakai font-display (otomatis di h1-h4), harga dan angka pakai "font-mono tabular-nums", isi pakai font sans bawaan.
- TANPA emoji. Ikon hanya dari components/Ikon.jsx (<Ikon nama="..."/>, rating <Bintang n={..}/>). Ikon baru: tambah path SVG garis ke BENTUK.
- Pola bagian halaman: eyebrow kecil (text-xs font-medium text-emerald-700) + h2 (text-2xl font-bold sm:text-3xl), isi di grid gap-4/gap-10,
  daftar bernomor pakai "divide-y divide-gray-200 border-y".
- Mobile-first 375 px tanpa geser samping, mode gelap harus terbaca (pemetaan .dark di globals.css), fokus keyboard tetap terlihat.
- Tanpa gradasi besar, tanpa bayangan tebal, tanpa rounded-2xl/3xl, tanpa warna di luar palet.
- Ubah seminimal mungkin dan hanya yang diminta. Jangan jalankan Git atau SQL. Setelah selesai: node scripts/cek-keamanan.mjs, npm run lint, npm run build, laporkan apa adanya.
```

## 1. Gaya dan nada

* Modern, rapi, banyak ruang kosong, hierarki jelas lewat ukuran dan berat huruf, bukan lewat warna ramai.
* Bahasa Indonesia sehari-hari, ringkas, tanpa istilah teknis. Tanpa emoji di UI, di teks, maupun di pesan error.
* Harga selalu memakai `rupiah()` dari `lib/format`. Jangan menulis format uang sendiri.
* Mobile-first. Semua halaman rapi di lebar 375 px tanpa geser samping.

## 2. Warna

Kelas `gray-*` dan `emerald-600/700` **dipetakan ulang** di `app/globals.css` (`@theme`). Tetap tulis nama kelas yang sama di komponen; hasilnya otomatis hangat (stone) dan hijau tua.

| Peran | Tulis di komponen | Tampil sebagai |
| :--- | :--- | :--- |
| Latar halaman | (body) | `#F9F8F6` (gelap `#171412`) |
| Kartu, panel | `bg-white border border-gray-200` | putih, border stone-200 (gelap `#1f1b19`, `#3a3532`) |
| Teks utama | `text-gray-900` | stone-900 |
| Teks pendukung | `text-gray-600` / `text-gray-500` | stone-600 / stone-500 |
| Aksi utama (tombol isi) | `bg-emerald-600 hover:bg-emerald-700 text-white` | emerald-800 / emerald-900 |
| Harga, tautan penting, eyebrow | `text-emerald-700` | emerald-900 (gelap `#6ee7b7`) |
| Info lembut | `bg-emerald-50` | hijau sangat muda |
| Tombol sekunder | `border border-gray-300 bg-white hover:bg-gray-50` | bingkai stone |
| WhatsApp / Bantuan CS | `border-green-600 text-green-700 hover:bg-green-50` | tetap hijau, sengaja beda dari emerald |
| Badge promo | `bg-amber-500 text-white` | Baru, Terlaris, Hemat Grosir |
| Habis / bahaya / error | `red-600`, `bg-red-50`, `text-red-700` | |
| Berhasil | `green-50`, `text-green-700` | |
| Harga normal dicoret | `text-gray-400 line-through` | |
| Warna tema browser | `#047857` | `viewport.themeColor` di `app/layout.js` |

Jangan memakai warna di luar daftar ini tanpa alasan kuat. Jangan menulis `stone-*` atau hex langsung di komponen.

## 3. Tipografi

Dimuat lewat `next/font/google` di `app/layout.js` (di-host sendiri, CSP tidak berubah). Jangan menambah font lain.

* **DM Sans**: teks isi (default `font-sans`).
* **Plus Jakarta Sans**: judul. `h1` sampai `h4` otomatis memakai `font-display` dengan `letter-spacing -0.025em`; untuk elemen lain pakai kelas `font-display`.
* **JetBrains Mono**: harga, jumlah slot, angka tabel. Pakai `font-mono tabular-nums`.
* Skala: hero `text-[clamp(2.25rem,4vw,3.35rem)] font-bold leading-[1.1] text-balance`; judul bagian `text-2xl font-bold sm:text-3xl`; judul kartu `text-base font-semibold`; isi `text-sm`/`text-base` dengan `leading-relaxed`; keterangan `text-xs text-gray-500`.
* Lebar isi `mx-auto max-w-6xl px-4 sm:px-6`. Jarak antar bagian beranda `space-y-16`.

## 4. Komponen

* **Kartu produk:** `rounded-xl border border-gray-200 bg-white transition-colors hover:border-emerald-800`, **tanpa bayangan**. Isi: foto `h-40`, badge kiri atas, tombol favorit bulat kanan atas, label "Habis / Slot Penuh" merah bila `sisa_slot <= 0`, kategori (`text-xs font-medium text-emerald-700`), nama, harga `font-mono font-semibold` dengan harga normal dicoret, **bar progres slot** (`h-1.5 rounded-full`, terisi `bg-emerald-600`, teks `terisi/total slot` dan `Sisa N`), tombol Bandingkan.
* **Panel/form:** `rounded-xl border border-gray-200 bg-white p-4`. Radius terbesar adalah `rounded-xl`; jangan memakai `rounded-2xl`/`rounded-3xl`. Pil kategori boleh `rounded-full`.
* **Tombol utama:** `inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700`. **Sekunder:** `rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-medium hover:bg-gray-50`. Tombol kecil di header/kartu: `rounded-lg px-3 py-1.5 text-sm`.
* **Header:** `header-kaca sticky top-0 z-30 border-b border-gray-200` (latar semi-transparan dengan blur di `globals.css`). Logo `font-display text-lg font-bold tracking-tight`. Tautan `text-sm font-medium text-gray-600 hover:text-gray-900 hover:underline underline-offset-4`. Keranjang: tombol emerald dengan badge angka `font-mono`. Panel admin memakai header ringkas.
* **Footer:** satu baris, `border-t border-gray-200 py-8 text-sm text-gray-600`, nama toko `font-display font-semibold`.
* **Pola bagian halaman:** eyebrow (`text-xs font-medium text-emerald-700`) + `h2`, lalu isi. Daftar langkah memakai `ol` dengan `divide-y divide-gray-200 border-y border-gray-200`, judul `0N. Judul`. Kartu keunggulan: `rounded-xl border bg-white p-5` dengan ikon dalam kotak `h-10 w-10 rounded-lg bg-emerald-50 text-emerald-800`.
* **Beranda:** hero dua kolom (teks + foto `rounded-xl border`), baris statistik tiga kolom dengan `border-t`, banner, produk, cara kerja (foto + daftar bernomor), keunggulan, FAQ (`details` berpemisah garis), ajakan penutup `rounded-xl bg-emerald-50`. Foto ada di `public/images/` dan memakai `<img>` biasa (beri komentar `eslint-disable-next-line @next/next/no-img-element`), selalu dengan `alt`.
* **Grid produk:** `grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4`. Isi halaman: `<main className="mx-auto max-w-6xl px-4 py-6">`, `body` `min-h-screen pb-16` (ruang untuk bar Bandingkan).
* **Input:** `rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800`; label membungkus kolom (`block text-sm font-medium`). Stepper jumlah `h-9 w-9 rounded border`.
* **Panel habis:** `rounded-xl border border-red-200 bg-red-50 p-4`, judul `font-semibold text-red-700`.
* **Form:** error merah (`text-red-600`/`text-red-700`, `role="alert"`), pesan berhasil hijau (`text-green-700` atau `text-emerald-700`, `role="status"`).
* **Kosong dan gagal:** selalu ada teks jelas (contoh "Belum ada produk kulakan yang dibuka."), bukan layar kosong.
* **Memuat dan 404:** skeleton memakai kelas `.skeleton` dalam grid yang menyerupai katalog (`app/loading.js`). Halaman 404: ikon `cari` dalam kotak, judul, satu kalimat, tombol "Kembali ke beranda Kulakno".

## 5. Ikon (tanpa emoji)

* Satu-satunya sumber ikon: `components/Ikon.jsx`. Pakai `<Ikon nama="keranjang" className="h-4 w-4" />`; `isi` untuk versi terisi (hati, bintang). Rating: `<Bintang n={rating} />`.
* Nama yang tersedia: `keranjang`, `user`, `chat`, `bandingkan`, `centang`, `silang`, `hati`, `tautan`, `matahari`, `bulan`, `bintang`, `printer`, `cari`, `paket`, `ai`, `pin`, `jam`, `telepon`, `uang`, `gembok`, `struk`, `tim`, `bot`.
* Ikon baru: tambahkan path SVG gaya garis (viewBox 24, stroke 2, ujung bulat) ke `BENTUK`. Jangan memasang `lucide-react` atau pustaka lain.
* Ikon dekoratif (`aria-hidden`); tombol tetap punya teks atau `aria-label`. Ikon tanpa teks hanya untuk aksi yang sudah umum (favorit, tema) dan wajib `aria-label`.
* Karakter seperti ★ ✓ ⚖ juga dianggap emoji: jangan dipakai di UI.

## 6. Mode gelap (US-25)

Dikendalikan kelas `.dark` pada `<html>` (`app/globals.css`). Tombol tema berikon matahari/bulan; pilihan disimpan di `localStorage` kunci `kulakno:tema`, dan skrip awal di `app/layout.js` (lewat `next/script`) mencegah kedip. Pakai kelas Tailwind yang sudah dipetakan di sana (`bg-white`, `bg-gray-50`, `bg-gray-200`, `bg-emerald-50`, `text-gray-*`, `text-emerald-700`, `border-gray-200`, `hover:text-gray-900`, dll).
Bila perlu warna baru, tambahkan pemetaan `.dark` di `globals.css`, jangan menulis warna tetap di komponen. Kelas dengan opasitas (mis. `bg-white/90`) tidak ikut terpetakan: pakai kelas khusus di `globals.css` seperti `.header-kaca`. Kontras teks harus tetap terbaca.

## 7. Aksesibilitas, gerak, dan performa

* Tombol dan tautan punya teks jelas atau `aria-label`. Gambar punya `alt`. Fokus keyboard tetap terlihat (`:focus-visible` di `globals.css`, jangan dihilangkan). Area sentuh nyaman di HP.
* Gerak hanya `transition-colors`; tanpa animasi besar. Hormati `prefers-reduced-motion`.
* Tautan eksternal dibuka di tab baru dengan `rel="noopener noreferrer"`. Tombol yang mengirim data dinonaktifkan saat memproses.
* Performa: foto statis ke `public/images/` maksimal sekitar 100 KB (lebar 900 px, JPEG kualitas 70). Efek blur hanya di header; jangan menambah `backdrop-blur` di banyak elemen. Data publik yang dibaca layout dan halaman sekaligus (mis. `getToko()`) sebaiknya dibungkus `cache()` dari React agar tidak query dobel.

## 8. Satuan dan harga per satuan (US-58)

* Di bawah harga per slot, bila `isi_per_slot` terisi, tampilkan satu baris kecil: `Rp X / kg` (teks `text-xs text-gray-500`).
  `X = harga / isi_per_slot`, satuan mengikuti kolom `satuan` (kg, liter, butir, pcs).
* Produk tanpa `isi_per_slot` tampil seperti sebelumnya, tanpa baris tambahan.
* Pembulatan ke rupiah penuh dengan `rupiah()`.

## 9. Halaman baru: Kalkulator HPP (US-56, US-57)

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
