# Cara pasang desain MarketNest di Kulakno

1. Buat cabang: `git checkout -b desain-baru`
2. Salin file dari folder ini ke repo (timpa jika sudah ada, simpan cadangan dulu):
   - app/globals.css, app/layout.js, app/page.js
   - components/*.js  (Button, Chip, Input, QuotaBar, ProductCard, KatalogGrid, Simulator, Navbar, Footer)
   - lib/wa.js, lib/contoh-data.js
3. Buka lib/wa.js, ganti NOMOR_WA dengan nomor WhatsApp admin.
4. Jalankan: `npm run dev`
5. Ganti data contoh (lib/contoh-data.js) dengan data Supabase milikmu.
6. Cek: `npm run lint && npm run build`, lalu commit dan push.

Catatan:
- Kode memakai Tailwind v4 (`@theme` di globals.css) dan alias `@/` (jsconfig.json).
- Jika app/page.js lama kamu sudah mengambil data dari Supabase, jangan ditimpa mentah-mentah:
  ambil strukturnya (hero, KatalogGrid, Simulator) lalu masukkan data aslimu ke KatalogGrid.
- Jika kamu punya halaman /admin dan /umkm, layout baru ini juga akan membungkusnya
  (Navbar + Footer). Pisahkan dengan route group jika tidak diinginkan.
