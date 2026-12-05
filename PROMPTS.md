# PROMPTS.md — Catatan Prompt Kulakno

Catatan prompt yang dipakai ke Agent (Antigravity) untuk fitur wajib
US-01 sampai US-06, beserta hasil yang saya cek.

Variabel lingkungan yang dipakai di semua fitur (sama di lokal dan Vercel):
`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`.

---

## US-01 — Katalog dari database

**Prompt**

```
Baca AGENTS.md dan docs/user-stories.md bagian US-01.

Ubah app/page.jsx supaya daftar produk diambil dari tabel "produk" di Supabase,
di sisi server, memakai SUPABASE_URL dan SUPABASE_SECRET_KEY dari environment
variable. Buat koneksi Supabase untuk server di folder lib/supabase.

Tampilkan produk dengan komponen KartuProduk yang sudah ada, tanpa mengubah
tampilannya. Kalau gagal mengambil data, tampilkan pesan error yang jelas di
halaman. Kalau tabel kosong, tampilkan tulisan "Belum ada produk". Hapus
CatatanBelumAktif dari halaman ini.
```

**Hasil**

- Beranda dan katalog menampilkan produk dari tabel `produk` (4 item aktif).
- Mengubah nama produk di Supabase Table Editor ikut mengubah tampilan.
- Masalah yang ditemukan: error `supabaseUrl is required` karena nama env di
  kode (`NEXT_PUBLIC_SUPABASE_*`) berbeda dengan di Vercel. Diperbaiki dengan
  menyamakan nama env di `lib/supabase/*.js` dan `proxy.js`.

## US-02 — Halaman detail produk

**Prompt**

```
Baca docs/user-stories.md bagian US-02.

Ubah app/produk/[id]/page.jsx supaya mengambil satu produk dari tabel "produk"
di Supabase berdasarkan id di URL, di sisi server, memakai koneksi Supabase
yang sudah dibuat di lib/supabase. Kalau produk tidak ditemukan, panggil
notFound(). Jangan ubah tampilannya. Hapus CatatanBelumAktif dari halaman ini,
tapi biarkan tombol WhatsApp.
```

**Hasil**

- Detail produk menampilkan nama, harga, supplier, DP, dan deskripsi dari
  database.
- ID yang tidak ada menampilkan halaman "tidak ditemukan".

## US-03 — Tombol pesan via WhatsApp

**Prompt**

```
Baca docs/rancangan-teknis.md bagian "Pesan WhatsApp (US-03)".

Ubah components/TombolWhatsApp.jsx menjadi tautan yang membuka https://wa.me/
ke nomor di lib/toko.js, dengan pesan otomatis berisi nama dan harga produk
dalam format rupiah. Pesan di-encode dengan encodeURIComponent dan dibuka di
tab baru. Pertahankan tampilan tombolnya. Hapus CatatanBelumAktif yang
menyebut US-03 di halaman detail produk.
```

**Hasil**

- Tombol "Pesan via WhatsApp" membuka `wa.me` dengan pesan berisi item, harga
  per slot, jumlah slot, dan estimasi total.
- Sudah dicoba di HP lewat link Vercel.

## US-04 — Login admin

**Prompt**

```
Baca AGENTS.md bagian aturan keamanan dan docs/user-stories.md bagian US-04.

Buat login admin memakai Supabase Auth (email dan password) dengan @supabase/ssr
dan cookie, memakai SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY. Login diproses
dengan Server Action di app/admin/actions.js dan disambungkan ke form di
app/admin/login/page.jsx. Login berhasil diarahkan ke /admin; login gagal
menampilkan pesan error yang jelas di halaman login. Buat juga tombol "Keluar"
di components/NavAdmin.jsx berfungsi: mengakhiri sesi lalu kembali ke
/admin/login. Jangan ubah tampilan. Hapus CatatanBelumAktif dari halaman login.
```

**Hasil**

- Password salah menampilkan "Email atau password salah".
- Login dengan akun admin berhasil masuk ke `/admin`; tombol Keluar kembali
  ke halaman login.

## US-05 — Ganti password admin

**Prompt**

```
Baca docs/user-stories.md bagian US-05.

Buat Server Action ganti password di app/admin/actions.js untuk admin yang
sedang login, memakai Supabase Auth. Validasi di server: password baru minimal
8 karakter dan harus sama dengan konfirmasi. Tampilkan pesan berhasil atau
pesan error yang jelas di halaman. Sambungkan ke form di
app/admin/password/page.jsx tanpa mengubah tampilannya. Hapus
CatatanBelumAktif dari halaman ini.
```

**Hasil**

- Password diganti lewat menu Ganti Password, baik di lokal maupun di Vercel.
- Login dengan password bawaan gagal; login dengan password baru berhasil.

## US-06 — Kunci semua halaman admin

**Prompt**

```
Baca AGENTS.md aturan keamanan nomor 3 dan 4, dan docs/user-stories.md bagian
US-06.

Buat file proxy.js di root proyek (Next.js 16). Semua rute /admin kecuali
/admin/login wajib login dengan Supabase Auth; kalau belum login, alihkan ke
/admin/login. Pastikan juga setiap Server Action yang mengubah data memeriksa
login di server. Hapus CatatanBelumAktif dari halaman /admin.
```

**Hasil**

- Membuka `/admin` tanpa login (jendela penyamaran) dialihkan ke
  `/admin/login`.
- `proxy.js` juga memeriksa `app_metadata.role === "admin"`, dan `/umkm/*`
  dialihkan ke `/umkm/login` (status 307) bila belum masuk.
- Cek jaringan di link Vercel: tidak ada permintaan ke `supabase.co` dari
  browser (semua akses Supabase terjadi di server).
