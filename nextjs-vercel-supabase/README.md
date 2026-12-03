# Kulakno — Next.js 16 + Supabase + Vercel

Aplikasi katalog patungan bahan baku UMKM Malang Raya dengan Next.js 16 (App Router, JavaScript), Tailwind CSS 4, Supabase (Postgres + Auth + Storage), dan Vercel.

## 1. Persiapan Supabase

1. Buat project baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, salin seluruh isi `docs/schema.sql`, lalu jalankan sekali untuk membuat tabel `produk`, aturan RLS, hak akses kolom (`catatan_supplier` tertutup untuk publik `anon`), bucket Storage `produk-foto`, dan 3 produk contoh opsional.
3. Buka **Authentication → Providers → Email** (atau **Sign In / Up**), **matikan opsi publik "Allow new users to sign up"** agar tidak ada akun selain admin yang bisa mendaftar.
4. Buat **1 akun admin** di **Authentication → Users → Add user** dengan password sementara.
   - Jika ingin memaksa admin mengganti password pada login pertama, tambahkan metadata pengguna:
     ```json
     { "wajib_ganti_password": true }
     ```
5. Ambil kredensial dari **Project Settings → API**:
   - `Project URL` → `SUPABASE_URL`
   - `Publishable / anon key` → `SUPABASE_PUBLISHABLE_KEY`

## 2. Jalankan di Lokal

```bash
cd nextjs-vercel-supabase
npm install
cp .env.example .env.local
```

Isi `.env.local`:

```env
SUPABASE_URL="https://xxxx.supabase.co"
SUPABASE_PUBLISHABLE_KEY="eyJ..."
AI_API_KEY="AIza..."
ADMIN_WHATSAPP_NUMBER="6281234567890"
```

Jalankan server pengembangan:

```bash
npm run dev
```

Buka `http://localhost:3000`. Halaman admin diakses langsung lewat `/admin/login`.

## 3. Deploy ke Vercel

1. Push folder `nextjs-vercel-supabase` ke repositori GitHub (atau import repo ini di Vercel dan atur **Root Directory** ke `nextjs-vercel-supabase`).
2. Tambahkan Environment Variables di Vercel Project Settings:
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
   - `AI_API_KEY` *(opsional, untuk tombol Buat Deskripsi dengan AI)*
   - `ADMIN_WHATSAPP_NUMBER` *(format `628...`, atau `belum dikonfirmasi`)*
3. Klik **Deploy**.
