-- Kulakno — skema database (Supabase / Postgres)
-- Jalankan sekali di SQL Editor Supabase. Jangan diubah tanpa diminta (lihat AGENTS.md).

-- 1. Tabel produk ------------------------------------------------------------
create table if not exists public.produk (
  id                  bigint generated always as identity primary key,
  kode_produk         text    not null unique,                 -- contoh: GB-001
  nama_produk         text    not null check (length(trim(nama_produk)) > 0),
  kategori            text    not null default 'Umum',
  deskripsi           text,
  foto_url            text,
  satuan_porsi        text    not null,
  harga_grosir        numeric not null check (harga_grosir >= 0),
  harga_eceran_normal numeric check (harga_eceran_normal is null or harga_eceran_normal >= 0),
  kuota_target        int4    not null check (kuota_target > 0),
  kuota_terisi        int4    not null default 0 check (kuota_terisi >= 0),
  batas_po            date,
  po_dibuka           boolean not null default true,            -- saklar buka/tutup PO manual oleh admin
  status_aktif        boolean not null default true,            -- false = disembunyikan dari katalog
  catatan_supplier    text,                                     -- PRIVAT: hanya admin
  created_at          timestamptz not null default now(),
  constraint kuota_tidak_melebihi_target check (kuota_terisi <= kuota_target),
  constraint eceran_tidak_lebih_murah   check (harga_eceran_normal is null or harga_eceran_normal >= harga_grosir)
);

-- 2. Row Level Security ------------------------------------------------------
alter table public.produk enable row level security;

drop policy if exists publik_baca_produk_aktif on public.produk;
create policy publik_baca_produk_aktif on public.produk
  for select to anon
  using (status_aktif = true);

-- Satu-satunya akun yang bisa login adalah admin (pendaftaran publik dimatikan di Supabase Auth).
drop policy if exists admin_kelola_produk on public.produk;
create policy admin_kelola_produk on public.produk
  for all to authenticated
  using (true) with check (true);

-- 3. Hak akses kolom: publik tidak boleh membaca catatan_supplier ------------
revoke all on public.produk from anon, authenticated;

grant select (id, kode_produk, nama_produk, kategori, deskripsi, foto_url, satuan_porsi,
              harga_grosir, harga_eceran_normal, kuota_target, kuota_terisi, batas_po,
              po_dibuka, status_aktif, created_at)
  on public.produk to anon;

grant select, insert, update, delete on public.produk to authenticated;

-- 4. Penyimpanan foto produk ---------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produk-foto', 'produk-foto', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists foto_baca_publik on storage.objects;
create policy foto_baca_publik on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'produk-foto');

drop policy if exists foto_admin_tambah on storage.objects;
create policy foto_admin_tambah on storage.objects
  for insert to authenticated
  with check (bucket_id = 'produk-foto');

drop policy if exists foto_admin_ubah on storage.objects;
create policy foto_admin_ubah on storage.objects
  for update to authenticated
  using (bucket_id = 'produk-foto');

drop policy if exists foto_admin_hapus on storage.objects;
create policy foto_admin_hapus on storage.objects
  for delete to authenticated
  using (bucket_id = 'produk-foto');

-- 5. Data contoh (OPSIONAL, hanya untuk pengujian) ----------------------------
-- SEMUA ANGKA DI BAWAH ADALAH SIMULASI. Ganti setelah harga dikonfirmasi pemilik.
-- Jangan menulis nama atau kontak supplier asli di file ini (file ini masuk repositori).
insert into public.produk
  (kode_produk, nama_produk, kategori, deskripsi, satuan_porsi, harga_grosir, harga_eceran_normal,
   kuota_target, kuota_terisi, batas_po)
values
  ('GB-001', 'Cup Plastik PP 14/16 oz Polos + Tutup', 'Kemasan',
   'Cup plastik polos untuk minuman dingin. Data simulasi.',
   '1 Pack (100 pcs)', 24000, 30000, 10, 4, current_date + 14),
  ('GB-002', 'Paper Cup 8-9 oz Polos (Minuman Panas) + Tutup', 'Kemasan',
   'Paper cup polos untuk minuman panas. Data simulasi.',
   '1 Pack (50 pcs)', 22000, 27000, 20, 8, current_date + 14),
  ('GB-003', 'Biji Kopi Sangrai House Blend Robusta-Arabika asal Malang', 'Kopi',
   'Biji kopi sangrai untuk kafe dan warkop. Data simulasi.',
   '1 Kemasan (1 kg)', 62000, 75000, 15, 6, current_date + 10)
on conflict (kode_produk) do nothing;
