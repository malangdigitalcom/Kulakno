# AGENTS: Aturan untuk Agent (Antigravity) di proyek Kulakno

Baca file ini, [DESIGN.md](DESIGN.md), [PRD.md](PRD.md), [user-stories.md](user-stories.md), dan [rancangan-teknis.md](rancangan-teknis.md) sebelum mengubah kode.
Jangan menebak. Bila dokumen dan kode berbeda, laporkan perbedaannya, jangan diam-diam memilih satu.

## Tentang proyek

Kulakno: buying group bahan baku dan kemasan untuk UMKM Malang Raya. Koordinator (admin) membuka slot, UMKM mengambil slot dan membayar DP
(simulasi), sisa dilunasi COD di luar aplikasi. Next.js 16 (App Router) di Vercel, Supabase (Postgres, Auth, Storage), Tailwind v4, bahasa Indonesia.

## Aturan kerja

1. Ubah seminimal mungkin dan hanya yang diminta. Jangan merombak tampilan atau logika lain.
2. Penguncian rute ada di `proxy.js` (Next.js 16), **bukan** `middleware`. Jangan membuat `middleware.js`.
3. **Tolak atau jangan jalankan perintah Git.** Commit dan push dilakukan manual oleh pemilik.
4. **Jangan menjalankan SQL.** Perubahan database hanya berupa file di `supabase/`; pemilik yang menjalankannya di Supabase SQL Editor.
5. Setelah perubahan, jalankan `node scripts/cek-keamanan.mjs`, `npm run lint`, dan `npm run build`. Laporkan hasilnya apa adanya.
6. Ikuti [DESIGN.md](DESIGN.md) untuk tampilan dan teks. Jangan menambah pustaka UI atau font eksternal tanpa alasan.

## Aturan keamanan (nomor dirujuk oleh prompt, jangan diubah urutannya)

1. **Rahasia hanya di server.** `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY` tidak boleh masuk kode klien, log, atau repo. `.env.local` tidak di-commit; yang ada hanya `.env.local.example`. Berkas server memakai `server-only`.
2. **Tidak ada panggilan Supabase dari browser.** Semua baca dan tulis lewat Server Component, Server Action, atau Route Handler.
3. **Setiap Server Action dan Route Handler yang mengubah atau membaca data non-publik memeriksa sesi di server** (`requireAdmin`, `requireUmkm`, atau `getAdmin`/`getUmkm`), bukan hanya mengandalkan `proxy.js`. Hanya aksi yang memang publik (`api/klik`, favorit, ulasan, tanya AI) yang boleh tanpa sesi.
4. **`proxy.js` mengunci `/admin/*` (peran admin) dan `/umkm/*` (login UMKM).** Dua sesi dan dua cookie terpisah. Akun admin tidak bisa masuk sebagai UMKM, dan sebaliknya. Pesanan, bill, dan halaman bayar hanya untuk pemilik pesanan (filter `umkm_id`).
5. **Validasi semua input di server** (`lib/validasi.js`, pemeriksaan UUID dan jumlah). Tampilkan error per kolom. Validasi di browser hanya kemudahan, bukan pengaman.
6. **Harga, total, DP, dan sisa COD dihitung ulang di server dari database.** Jangan memercayai nilai dari form. Slot dikurangi hanya lewat `bayar_dp_sukses` (atomik, tidak boleh minus). Pesanan yang sudah final tidak diproses ulang.
7. **Perubahan skema lewat file SQL bertahap yang aman dijalankan ulang** (`create ... if not exists`, `drop policy if exists`). Tabel baru wajib `enable row level security`. Tabel sensitif (`pesanan_po`, `umkm_akun`, `rate_limit`, `log_admin`, `klik_wa`) tanpa policy untuk `anon`. Fungsi sensitif hanya untuk `service_role`.
8. **Data publik dibaca lewat `lib/supabase/public.js`** (kunci publik, dibatasi RLS) dan hanya kolom yang dibutuhkan (tanpa `select *` untuk data baru). Penulisan memakai `lib/supabase/admin.js` setelah pemeriksaan di server.
9. **Pembatas laju bersama.** Semua form dan aksi publik (login admin dan UMKM, daftar, pesan slot, ulasan, tanya AI, `api/klik`) memakai `await batasiDb()` dari `lib/ratelimit.js`. `batasi()` (memori) hanya cadangan bila database gagal. Pesan batas: "Terlalu banyak percobaan…"; klik memberi status 429.
10. **Tanpa `dangerouslySetInnerHTML`, `eval`, dan `console.log` yang memuat data sensitif.** Error ke pengguna tidak membocorkan stack trace, path server, atau pesan database.
11. **Header keamanan, CSP, dan `noindex` untuk `/admin` dan `/umkm` tidak boleh dilonggarkan.** Dependensi baru butuh alasan dan harus lolos `npm audit --omit=dev`.
12. **Privasi kalkulator HPP.** Resep dan angka biaya pengguna dihitung di browser, tidak dikirim ke server, tidak disimpan di database, dan tidak masuk log. Boleh disimpan di `localStorage` dengan `try/catch`. Satu-satunya data yang dibaca server untuk fitur ini adalah kolom produk publik.

Uji ketahanan yang harus tetap lolos (SEC-A sampai SEC-E) ada di [user-stories.md](user-stories.md) bagian E.

## Struktur penting

| Lokasi | Isi |
| :--- | :--- |
| `proxy.js` | Penguncian rute |
| `lib/auth.js` | `requireAdmin`, `getAdmin`, `requireUmkm`, `getUmkm` |
| `lib/po.js` | Metode bayar simulasi, `hitungDP`, `kodeInvoice` |
| `lib/ratelimit.js` | `batasi` (memori), `batasiDb` (rpc `cek_rate_limit`) |
| `lib/validasi.js` | Validasi form produk |
| `lib/data.js`, `lib/data-lanjut.js` | Pembacaan data publik |
| `supabase/` | SQL bertahap 01 sampai 05 |
| `scripts/` | `cek-keamanan.mjs`, `buat-admin.mjs`, `buat-ikon.mjs` |

## Catatan hal yang belum final

* Tombol "sukses" DP adalah **simulasi**; versi produksi wajib memakai notifikasi penyedia pembayaran yang diverifikasi di server.
* Nomor WhatsApp, alamat, dan jam buka masih placeholder di beberapa tempat; jangan mengarang data asli.
* Jangan menambah data harga contoh untuk telur, susu, atau sayur.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
