# Rancangan Teknis — Kulakno

Acuan struktur folder dan alur data. Baca bersama `AGENTS.md`, `docs/user-stories.md`, dan `docs/schema.sql`.
Stack: Next.js 16 (App Router, JavaScript), Tailwind CSS 4, Supabase, Vercel.

## Prinsip

1. **Supabase hanya diakses dari server.** Browser tidak pernah memegang kunci atau memanggil Supabase langsung.
2. **Dua jalur klien Supabase**, supaya `catatan_supplier` tidak bisa bocor ke halaman publik:
   - `klienPublik()` memakai `SUPABASE_PUBLISHABLE_KEY` tanpa sesi, sehingga selalu berperan `anon`. Dipakai semua halaman publik, bahkan saat admin sedang login.
   - `klienAdmin()` memakai `@supabase/ssr` dengan cookie sesi, sehingga berperan `authenticated`. Hanya dipakai di area admin.
3. **Logika hitung terpusat** di `lib/hitung.js` sebagai fungsi murni. Halaman publik, server action, dan pesan WhatsApp memakai fungsi yang sama.
4. **Server yang menentukan benar.** Validasi di klien hanya kemudahan, bukan pengaman.

## Struktur folder

```
app/
  layout.js                  # font, token warna, registrasi service worker, metadata
  globals.css                # token warna Tailwind 4
  manifest.js                # PWA: manifest.webmanifest
  page.js                    # katalog publik (US-05..12)
  loading.js                 # skeleton katalog
  error.js                   # pesan gagal + tombol muat ulang
  not-found.js               # 404 ramah
  offline/page.js            # layar "tidak ada koneksi"
  produk/[id]/
    page.js                  # detail produk (US-13, 14)
    loading.js
  admin/
    login/
      page.js                # form login (US-24)
      actions.js             # login
    layout.js                # kerangka admin + tombol logout
    page.js                  # dashboard + ringkasan (US-31, 43)
    actions.js               # logout, ubahKuota, bukaTutupPo, ubahStatusAktif, hapusProduk
    produk/
      baru/page.js           # tambah (US-32)
      [id]/ubah/page.js      # ubah (US-33)
      actions.js             # simpanProduk (+ unggah foto), buatDeskripsiAI
    password/
      page.js                # ganti password (US-27, 30)
      actions.js             # gantiPassword
components/
  KartuProduk.js             # kartu katalog (server)
  BarKuota.js                # progress bar kuota
  PencarianFilter.js         # "use client": q, kategori, status, reset
  Paginasi.js
  KalkulatorPesan.js         # "use client": jumlah, total, hemat, tombol WhatsApp
  FormProduk.js              # form tambah/ubah
  TabelProdukAdmin.js
  KontrolKuota.js            # "use client": +1 / -1 / input angka
  RegistrasiSW.js            # "use client": mendaftarkan sw.js
  CatatanBelumAktif.js       # bawaan template; dihapus dari halaman yang sudah selesai
lib/
  supabase/
    publik.js                # klienPublik()
    admin.js                 # klienAdmin() (cookie sesi)
  auth.js                    # wajibAdmin()
  hitung.js                  # fungsi murni (lihat bawah)
  validasi.js                # validasiProduk(), validasiFoto(), validasiPasswordBaru()
  ai.js                      # panggilan AI di server
  toko.js                    # nama aplikasi, nomor WhatsApp admin, wilayah
  data-contoh.js             # dipakai sebelum terhubung database
proxy.js                     # proteksi /admin (pengganti middleware.js)
public/
  sw.js                      # service worker
  icons/                     # ikon 192 dan 512 px
docs/                        # PRD.md, user-stories.md, rancangan-teknis.md, schema.sql
```

## Rute

| Rute | Akses | Keterangan |
|---|---|---|
| `/` | publik | Katalog. Parameter URL: `q`, `kategori`, `status`, `page` |
| `/produk/[id]` | publik | Detail dan kalkulator. `params` adalah Promise: `await params` |
| `/offline` | publik | Layar tanpa koneksi |
| `/admin/login` | publik | Satu-satunya halaman admin tanpa sesi |
| `/admin` dan turunannya | admin | Dilindungi `proxy.js` dan dicek ulang di tiap action |

## Fungsi murni (`lib/hitung.js`)

| Fungsi | Hasil |
|---|---|
| `hariIni()` | Tanggal `YYYY-MM-DD` zona Asia/Jakarta |
| `sisaKuota(p)` | `kuota_target - kuota_terisi` |
| `statusPo(p, hari)` | `"penuh"` jika sisa ≤ 0; `"ditutup"` jika `po_dibuka` false atau `batas_po` < hari; selain itu `"dibuka"` |
| `hitungTotal(p, jumlah)` | `jumlah × harga_grosir` |
| `hitungHemat(p, jumlah)` | `jumlah × (harga_eceran_normal − harga_grosir)`, `null` bila eceran kosong |
| `formatRupiah(n)` | `Rp12.500` |
| `buatPesanWa(p, jumlah)` | Teks pesan: kode, nama, satuan, jumlah, total |
| `buatTautanWa(p, jumlah)` | `https://wa.me/<nomor>?text=<encodeURIComponent(pesan)>` |

Fungsi ini tidak menyentuh database dan tidak boleh menerima `catatan_supplier`.

## Alur data

### 1. Katalog publik (US-05 sampai US-12)
1. `app/page.js` (Server Component) membaca `searchParams`.
2. `klienPublik()` mengambil semua produk `status_aktif = true` dengan **daftar kolom eksplisit** (tanpa `select("*")`).
3. Pencarian, filter kategori, filter status, dan paginasi dilakukan di memori memakai `lib/hitung.js`. Alasannya: status PO bergantung pada perbandingan antarkolom dan tanggal, dan katalog diperkirakan kecil. Jika produk melebihi sekitar 200, pindahkan ke view atau RPC.
4. Halaman menampilkan 8 sampai 12 produk per halaman.

### 2. Detail dan pesan WhatsApp (US-13 sampai US-23)
1. `produk/[id]/page.js` mengambil satu produk lewat `klienPublik()`. Tidak ditemukan atau nonaktif memanggil `notFound()`.
2. Server mengirim **props polos** (tanpa rahasia) ke `KalkulatorPesan`.
3. `KalkulatorPesan` membatasi jumlah antara 1 dan `sisaKuota`, menghitung total dan hemat, lalu membuka `buatTautanWa`.
4. Jika `statusPo` bukan `"dibuka"`, tombol dan kalkulator nonaktif berlabel "Kuota Penuh / PO Ditutup".
5. Pesan tidak memuat data supplier karena datanya memang tidak pernah sampai ke halaman ini.

### 3. Login dan proteksi admin (US-24 sampai US-30)
1. `proxy.js` menyegarkan sesi dan mengarahkan permintaan `/admin/*` (kecuali `/admin/login`) tanpa sesi ke `/admin/login`.
2. Aksi login memakai `signInWithPassword`. Pesan gagal bersifat umum.
3. `wajibAdmin()` di `lib/auth.js` memakai `auth.getUser()` (bukan `getSession()`) dan melempar atau mengarahkan bila tidak sah. **Setiap Server Action admin memanggilnya di baris pertama.**
4. Ganti password: verifikasi password lama dengan `signInWithPassword`, validasi password baru (minimal 12 karakter, huruf dan angka), lalu `auth.updateUser`.
5. Akun awal memakai password sementara. Setelah login pertama, aplikasi memaksa ke `/admin/password` sebelum dashboard.
6. Logout memanggil `signOut` dan mengarahkan ke login. Sesi habis dialihkan ke login dengan pesan "Sesi berakhir".

### 4. Kelola produk dan foto (US-31 sampai US-38)
1. Dashboard memakai `klienAdmin()` dan boleh membaca `catatan_supplier`.
2. `simpanProduk`: `wajibAdmin()` → `validasiProduk(formData)` → jika ada foto, `validasiFoto` (JPEG/PNG/WebP, maksimal 2 MB) → unggah ke bucket `produk-foto` → simpan `foto_url` → `revalidatePath("/")`.
3. `hapusProduk` dipanggil setelah dialog konfirmasi di klien. Server tetap memeriksa admin.
4. Foto lama dihapus dari Storage saat produk dihapus atau fotonya diganti.

### 5. Kuota dan status PO (US-39 sampai US-43)
1. `KontrolKuota` (klien) memanggil `ubahKuota(id, nilaiBaru)` atau `ubahKuota(id, delta)`.
2. Server: `wajibAdmin()` → baca produk → hitung ulang → tolak jika di luar 0 sampai `kuota_target` (respons 400) → simpan → `revalidatePath("/")` dan `revalidatePath("/produk/" + id)`.
3. `bukaTutupPo` mengubah `po_dibuka`. PO yang melewati `batas_po` dianggap ditutup oleh `statusPo`, tanpa tindakan admin.

### 6. Deskripsi AI (US-44, 45)
1. Tombol di form memanggil `buatDeskripsiAI({ nama, kategori, satuan })`.
2. Server: `wajibAdmin()` → `lib/ai.js` memakai `AI_API_KEY` dengan batas waktu sekitar 15 detik.
3. Prompt hanya memuat tiga data di atas. Instruksinya: tulis netral, tanpa merek atau pemasok, tanpa klaim yang tidak diberikan.
4. Hasil dikembalikan ke kolom deskripsi dan bisa disunting. Jika gagal, tampil pesan ramah dan admin mengetik manual.
5. `catatan_supplier` **tidak pernah** menjadi masukan.

### 7. PWA (US-46 sampai US-49)
- `app/manifest.js` menghasilkan manifest (nama Kulakno, warna tema, ikon 192 dan 512).
- `public/sw.js`: halaman navigasi memakai jaringan lebih dulu, dan jika gagal menampilkan `/offline`. Hanya aset statis dan halaman offline yang di-cache. Data harga dan kuota tidak di-cache.
- `RegistrasiSW` mendaftarkan service worker di `layout.js`.

## Penanganan error

| Situasi | Perilaku |
|---|---|
| Gagal memuat data | `error.js`: pesan ramah dan tombol muat ulang |
| Produk tidak ada | `not-found.js` |
| Input tidak valid | Server mengembalikan daftar pesan per kolom, tampil di form |
| Tanpa sesi | Dialihkan ke `/admin/login` |
| Kegagalan tak terduga | Catat detail di log server, tampilkan pesan umum ke pengguna |

## Pemetaan ke user story

| Bagian | Story |
|---|---|
| Fondasi dan data | US-01 sampai US-04 |
| Katalog | US-05 sampai US-12 |
| Detail dan kalkulator | US-13 sampai US-18 |
| WhatsApp | US-19 sampai US-23 |
| Auth admin | US-24 sampai US-30 |
| Produk admin | US-31 sampai US-38 |
| Kuota dan PO | US-39 sampai US-43 |
| AI | US-44, US-45 |
| PWA dan HP | US-46 sampai US-49 |
| Rilis | US-50 |

## Catatan

- `SUPABASE_SECRET_KEY` belum dibutuhkan untuk MVP (ganti password dan CRUD memakai sesi admin). Jangan dipakai kecuali ada kebutuhan yang jelas, dan hanya di server.
- Nomor WhatsApp admin ada di `lib/toko.js`. Nilai awal `"belum dikonfirmasi"`. Jika belum diisi, tombol pesan menampilkan keterangan, bukan error.
