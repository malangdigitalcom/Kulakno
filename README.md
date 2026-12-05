# Kulakno — Buying Group Bahan Baku & Kemasan UMKM

Next.js (App Router) + Tailwind + Supabase + Vercel.

## Menjalankan
1. `cp .env.local.example .env.local` lalu isi nilainya (jangan di-commit).
2. Di Supabase → SQL Editor, jalankan berurutan: `supabase/01-dasar.sql`, `02-pesanan.sql`, `03-lanjutan.sql`, `04-po.sql`.
3. `npm install` · `node scripts/buat-ikon.mjs` · `node --env-file=.env.local scripts/buat-admin.mjs admin@kulakno.id PasswordSementara123`
4. `npm run dev` → http://localhost:3000 (admin: `/admin/login`, UMKM: `/umkm/login`).

## Variabel lingkungan
| Nama | Sisi | Keterangan |
| --- | --- | --- |
| NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY | publik | Dibatasi RLS |
| SUPABASE_SERVICE_ROLE_KEY | **server saja** | Mutasi data & Storage |
| GEMINI_API_KEY, GEMINI_MODEL | **server saja** | AI deskripsi & tanya-jawab |
| NEXT_PUBLIC_SITE_URL | publik | URL Vercel (sitemap/robots) |

## Cek kualitas
`node scripts/cek-keamanan.mjs && npm run lint && npm run build`
