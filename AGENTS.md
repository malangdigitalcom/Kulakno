# Aturan untuk AI Agent

Baca file ini sebelum mengerjakan apa pun. Aturan di sini berlaku untuk setiap prompt.

## Tentang proyek

Kulakno adalah aplikasi katalog group buying bahan baku untuk UMKM di Malang Raya (kafe, restoran, warkop, katering). Pengunjung melihat paket patungan, mengecek sisa kuota, menghitung simulasi total dan hemat, lalu memesan lewat WhatsApp Admin. Admin masuk ke halaman admin untuk mengganti password, mengelola produk, dan memperbarui kuota PO.

Hanya ada dua peran: **pembeli** (publik, tanpa login) dan **admin** (satu akun). Supplier tidak punya akun dan tidak mengakses aplikasi.

Sebelum mengerjakan fitur, baca:

- `docs/PRD.md` untuk tujuan dan ruang lingkup
- `docs/user-stories.md` untuk kriteria selesai setiap fitur (US-01, US-02, dan seterusnya)
- `docs/rancangan-teknis.md` untuk alur data dan struktur folder
- `DESIGN.md` untuk aturan tampilan

## Stack (jangan diganti)

- Next.js 16 dengan App Router, JavaScript (bukan TypeScript)
- Tailwind CSS 4, token warna ada di `app/globals.css`
- Supabase (`@supabase/supabase-js` dan `@supabase/ssr` sudah terpasang)
- Hosting di Vercel

## Aturan keamanan (wajib)

1. Supabase hanya boleh diakses dari server: Server Component, Server Action, atau Route Handler. Jangan membuat client Supabase di file yang memakai `"use client"`.
2. Environment variable tidak boleh memakai awalan `NEXT_PUBLIC_`. Nama variabel: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (lihat `.env.example`). Kunci layanan AI juga hanya boleh dibaca di server.
3. Setiap aksi yang mengubah data (ganti password, tambah, ubah, hapus produk, ubah kuota, buka/tutup PO) wajib memeriksa di server bahwa admin sudah login sebelum dijalankan.
4. Semua halaman di bawah `/admin` (kecuali `/admin/login`) hanya boleh dibuka admin yang sudah login.
5. Jangan menulis kunci, password, atau email admin di dalam kode.
6. Jangan mematikan Row Level Security (RLS) dan jangan mengubah aturan di `docs/schema.sql` tanpa diminta.
7. **Kolom `catatan_supplier` bersifat privat.** Jangan memilihnya di query halaman publik, jangan menampilkannya di luar halaman admin, jangan memasukkannya ke pesan WhatsApp, dan jangan mengirimkannya ke layanan AI. Query publik harus menyebut kolom satu per satu (jangan memakai `select("*")`).
8. Nama atau kontak supplier tidak boleh muncul di layar pembeli, respons API publik, atau pesan WhatsApp.
9. Kuota dan status PO dihitung ulang di server. Jangan mempercayai angka yang dikirim dari browser.
10. Pendaftaran akun publik tidak boleh ada. Jangan membuat halaman atau endpoint registrasi.
11. Pesan error ke pengguna harus ramah. Jangan menampilkan stack trace atau struktur database.

## Catatan Next.js 16

- `params` pada halaman dinamis berupa Promise: gunakan `const { id } = await params`.
- File untuk memproteksi rute bernama `proxy.js` di root proyek (pengganti `middleware.js`).
- Gunakan Server Action untuk memproses form.

## Data

Tabel `produk` dengan kolom: `id`, `kode_produk`, `nama_produk`, `kategori`, `deskripsi`, `foto_url`, `satuan_porsi`, `harga_grosir`, `harga_eceran_normal` (opsional), `kuota_target`, `kuota_terisi`, `batas_po`, `po_dibuka`, `status_aktif`, `created_at`, dan `catatan_supplier` (privat, hanya admin). Jangan mengganti nama kolom. Data contoh di `lib/data-contoh.js` memakai nama kolom yang sama dan tidak dipakai lagi setelah halaman terhubung ke database.

Aturan turunan:

- `sisa_kuota = kuota_target - kuota_terisi`.
- Produk **penuh** jika `sisa_kuota <= 0`.
- Produk **ditutup** jika `batas_po` sudah lewat (zona waktu Asia/Jakarta) atau PO ditutup manual oleh admin.
- Jika penuh atau ditutup, tombol pesan WhatsApp dan kalkulator nonaktif dengan label "Kuota Penuh / PO Ditutup".

Identitas toko (nama aplikasi, nomor WhatsApp admin, wilayah layanan) ada di `lib/toko.js`. Nilai yang belum diketahui ditulis `"belum dikonfirmasi"`, jangan menebak.

## Fitur khusus Kulakno

- **Kalkulator simulasi:** jumlah porsi minimal 1 dan maksimal `sisa_kuota`. Total = `jumlah × harga_grosir`. Estimasi hemat = `jumlah × (harga_eceran_normal − harga_grosir)`, hanya ditampilkan jika harga eceran diisi.
- **Pesan WhatsApp:** berisi Kode Produk, Nama Bahan Baku, Satuan Porsi, Jumlah Porsi, dan Total Estimasi Tagihan, satu informasi per baris. Teks wajib di-encode dengan `encodeURIComponent`.
- **Deskripsi AI:** dipanggil dari server. Prompt hanya memakai nama, kategori, dan satuan produk. Hasilnya netral, tanpa menyebut merek atau pemasok, dan tidak menambah klaim yang tidak diberikan. Jika AI gagal, admin tetap bisa mengetik manual.
- **PWA:** `manifest.webmanifest`, ikon, dan service worker. Jangan menyimpan data harga atau kuota di cache tanpa penanda.

## Di luar lingkup (jangan dibangun)

Login atau dashboard supplier, marketplace multi-penjual, akun atau registrasi pembeli, keranjang multi-item, kurir dan pelacakan resi, akuntansi atau ERP, serta refund otomatis di dalam aplikasi. Jika diminta fitur di luar daftar user story, tanyakan dulu.

## Cara bekerja

1. Kerjakan satu fitur atau satu user story per prompt.
2. Ubah hanya file yang disebut atau yang memang dibutuhkan fitur itu.
3. Pakai komponen yang sudah ada di `components/` sebelum membuat yang baru.
4. Jangan memasang paket npm baru tanpa diminta.
5. Jangan menjalankan perintah Git apa pun (commit, push, dan lainnya dilakukan manual oleh pengguna).
6. Hapus komponen `CatatanBelumAktif` dari halaman yang fiturnya sudah selesai.
7. Setelah selesai, jelaskan singkat: file apa saja yang diubah dan cara mengetesnya, lalu laporkan hasil tiap kriteria penerimaan (KP) di user story terkait.
8. Jika ada keputusan produk yang belum jelas (harga, nomor WhatsApp, kebijakan jika kuota tidak tercapai), tanyakan, jangan mengarang.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
