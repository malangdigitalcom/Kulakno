# Rancangan Teknis: Kulakno

Dokumen terkait: [PRD.md](PRD.md) · [user-stories.md](user-stories.md) · [schema.sql](schema.sql) · [AGENTS.md](AGENTS.md)

Dirangkum dari kode pada commit `e5820da`.

## 1. Arsitektur

```text
Browser
  |  halaman publik, /umkm/*, /admin/*
  v
Next.js 16 (Vercel)
  proxy.js ........... penjaga awal: /admin/* (role admin), /umkm/* (login UMKM)
  Server Components .. membaca data (lib/data.js memakai kunci publik + RLS)
  Server Actions ..... menulis data (service role), cek sesi, validasi, batas laju
  Route Handlers ..... /api/klik, /admin/ekspor
  lib/ai.js .......... Gemini dari server (timeout 15 detik)
  |
  v
Supabase: Postgres (RLS), Auth (dua cookie sesi), Storage (bucket produk-foto)
```

* Tidak ada panggilan Supabase dari browser. Kunci rahasia hanya di server.
* Data publik dibaca lewat `lib/supabase/public.js`, sehingga RLS yang membatasinya.
* Semua penulisan memakai `lib/supabase/admin.js` (service role) setelah pemeriksaan di server.

## 2. Struktur kode

| Folder / file | Isi |
| :--- | :--- |
| `proxy.js` | Penguncian rute (Next.js 16, bukan `middleware`) |
| `app/` | Halaman publik, `app/admin/(panel)/*`, `app/umkm/*`, `app/api/klik` |
| `components/` | Komponen UI (kartu, panel pesan, filter, AI, tema) |
| `lib/auth.js` | `requireAdmin`, `getAdmin`, `requireUmkm`, `getUmkm` |
| `lib/po.js` | Metode bayar simulasi, `hitungDP`, `kodeInvoice`, `nextAman` |
| `lib/ratelimit.js` | `batasi` (memori) dan `batasiDb` (rpc `cek_rate_limit`) |
| `lib/validasi.js` | Validasi form produk |
| `lib/data.js`, `lib/data-lanjut.js` | Pembacaan produk, kategori, varian, ulasan |
| `lib/ai.js` | Pemanggilan Gemini |
| `scripts/` | `buat-admin.mjs`, `buat-ikon.mjs`, `cek-keamanan.mjs` |
| `supabase/` | SQL bertahap 01 sampai 05 |

## 3. Alur pesanan

```text
UMKM pilih slot -> buatPesanan (server)
   - requireUmkm, batas laju, cek UUID dan jumlah
   - baca produk dan varian dari DB, hitung total, DP, sisa
   - insert pesanan_po (status_dp = 'menunggu')
        |
        v
/umkm/bayar/[id] -> prosesSimulasi (server)
   - pesanan harus milik UMKM ini dan masih 'menunggu'
   - aksi 'sukses' -> rpc bayar_dp_sukses
        sukses       -> status 'sukses', slot berkurang, ke /umkm/bill/[id]
        slot_kurang  -> status 'gagal'
        sudah_final  -> tidak ada perubahan
   - aksi 'gagal' / 'batal' -> status diubah bila masih 'menunggu'
```

Catatan: tombol "sukses" dipicu oleh pemilik pesanan sendiri, jadi ini **simulasi saja**. Versi produksi
memakai notifikasi dari penyedia pembayaran yang diverifikasi di server, dan `bayar_dp_sukses`
hanya dipanggil dari penerima notifikasi itu.

## 4. Pesan WhatsApp (US-03)

* Tautan: `https://wa.me/<nomor>?text=<pesan>`, dibuka di tab baru.
* Nomor dari tabel `pengaturan` (cadangan di `lib/toko.js`), format internasional tanpa `+` dan spasi.
* Pesan memuat nama produk, harga per slot, jumlah slot, dan estimasi total dalam rupiah.
* Pesan dibuat dengan `encodeURIComponent`. Klik dicatat ke `klik_wa` tanpa data pribadi.

## 5. Kalkulator HPP (US-56, US-57, tahap lanjutan)

Perhitungan berjalan di browser. Rumus ada di [PRD.md](PRD.md) bagian 7.2.

```text
HPP per porsi   = jumlah(takaran_i x harga_satuan_i) / porsi_per_resep
margin (%)      = (harga_jual - HPP) / harga_jual x 100
hemat per porsi = jumlah(takaran_i x (eceran_i - patungan_i)) / porsi_per_resep
patungan_i      = produk.harga / produk.isi_per_slot
eceran Kulakno  = produk.harga_normal / produk.isi_per_slot
```

* Data produk untuk ajakan patungan diambil lewat Server Component atau Server Action yang hanya
  mengembalikan kolom publik: `id`, `nama`, `harga`, `harga_normal`, `satuan`, `isi_per_slot`, `sisa_slot`.
* Resep tidak dikirim ke server dan tidak disimpan di database. Boleh disimpan di `localStorage` sebagai
  kemudahan per pengguna dan halaman harus tetap berjalan bila `localStorage` gagal.
* Satuan bahan harus sama dengan satuan produk agar dicocokkan. Jika berbeda, tidak ada kotak ajakan.
* Bagi dengan nol dan nilai negatif ditangani, tidak boleh muncul `NaN` atau `Infinity`.

## 6. Variabel lingkungan

| Nama | Sisi | Keterangan |
| :--- | :--- | :--- |
| `SUPABASE_URL` | server | URL proyek Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | server | Kunci publik, dibatasi RLS |
| `SUPABASE_SECRET_KEY` | **server saja** | Kunci rahasia untuk penulisan dan Storage |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | **server saja** | AI deskripsi dan tanya-jawab |
| `NEXT_PUBLIC_SITE_URL` | publik | URL situs untuk sitemap dan robots |

Setelah mengubah variabel di Vercel, lakukan **Redeploy**. Setelah mengubah `.env.local`, jalankan ulang `npm run dev`.

## 7. Urutan menjalankan database

1. Supabase, SQL Editor: jalankan `supabase/01-dasar.sql`, `02-pesanan.sql`, `03-lanjutan.sql`, `04-po.sql`.
2. Untuk tahap lanjutan: jalankan `supabase/05-ratelimit-hpp.sql`.
3. Database baru dari nol bisa langsung memakai `docs/schema.sql` (gabungan 01 sampai 05).
4. Semua file aman dijalankan ulang.

SQL 01 sampai 05 sudah diuji di Postgres 16 lokal dengan tiruan skema `auth` dan `storage`: berjalan dua kali
tanpa error, `cek_rate_limit` memblokir setelah batas, `bayar_dp_sukses` menolak slot berlebih, dan
`anon` tidak bisa membaca `pesanan_po`, `rate_limit`, atau `log_admin`. Uji ini bukan pengganti uji di Supabase asli.
