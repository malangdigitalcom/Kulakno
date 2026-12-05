# Kulakno — Buying Group Bahan Baku & Kemasan UMKM

Next.js (App Router) + Tailwind + Supabase + Vercel.

## Tentang aplikasi ini

Kulakno adalah katalog *buying group* bahan baku dan kemasan untuk UMKM Malang
Raya (kafe, warkop, resto, katering). UMKM membeli porsi kecil (slot) dengan
harga grosir, membayar DP di aplikasi, lalu melunasi sisanya saat barang
diterima (COD) di luar aplikasi.

- **Aplikasi:** https://kulakno.vercel.app
- **Katalog publik:** daftar item, detail produk, kategori, pencarian, urutan
  pilihan Kulakno, produk terkait, dan perbandingan dua produk.
- **Pemesanan:** pesan via WhatsApp dengan pesan otomatis, keranjang, serta
  pesan slot PO (bayar DP) untuk akun UMKM.
- **Pengalaman pengguna:** favorit tersimpan di browser, mode gelap/terang,
  PWA (bisa dipasang di HP), ulasan kualitas barang, dan asisten AI tanya
  jawab produk.
- **Panel admin:** produk (tambah, ubah, hapus, urutan, varian), pesanan PO,
  kategori, ulasan, banner, impor CSV, pengaturan toko, akun admin, log
  aktivitas, dan ganti password.
- **Keamanan:** halaman `/admin` dan `/umkm` dikunci dengan Supabase Auth
  (dua cookie sesi terpisah), kunci rahasia hanya dibaca di server, dan
  data publik dibatasi RLS.

## Menjalankan

1. `cp .env.local.example .env.local` (Windows: `copy .env.local.example .env.local`)
   lalu isi nilainya. **Jangan di-commit.**
2. Di Supabase → SQL Editor, jalankan berurutan: `supabase/01-dasar.sql`,
   `02-pesanan.sql`, `03-lanjutan.sql`, `04-po.sql`.
3. Jalankan:
   ```
   npm install
   node scripts/buat-ikon.mjs
   node --env-file=.env.local scripts/buat-admin.mjs <email-admin> <password-sementara>
   ```
   Ganti password sementara itu segera lewat menu **Ganti Password** di admin.
4. `npm run dev` → <http://localhost:3000>
   (admin: `/admin/login`, UMKM: `/umkm/login`).

## Variabel lingkungan

Nama yang sama dipakai di `.env.local` (lokal) dan Environment Variables
Vercel. Tidak ada yang berawalan `NEXT_PUBLIC_` kecuali URL situs, karena
semua akses Supabase dilakukan di sisi server.

| Nama                         | Sisi            | Keterangan                              |
| ---------------------------- | --------------- | --------------------------------------- |
| SUPABASE_URL                 | server          | Project URL Supabase                    |
| SUPABASE_PUBLISHABLE_KEY     | server          | Kunci publik (`sb_publishable_…`), dibatasi RLS |
| SUPABASE_SECRET_KEY          | **server saja** | Kunci rahasia (`sb_secret_…`): mutasi data & Storage |
| GEMINI_API_KEY, GEMINI_MODEL | **server saja** | AI deskripsi & tanya-jawab produk       |
| NEXT_PUBLIC_SITE_URL         | publik          | URL Vercel (sitemap/robots)             |

Setelah mengubah variabel di Vercel, lakukan **Redeploy**. Setelah mengubah
`.env.local`, hentikan lalu jalankan ulang `npm run dev`.

## Cek kualitas

```
node scripts/cek-keamanan.mjs && npm run lint && npm run build
```

## Catatan pengembangan

Prompt AI yang dipakai membangun fitur wajib (US-01 sampai US-06) dicatat di
[PROMPTS.md](./PROMPTS.md).
