-- docs/schema.sql: gabungan supabase/01 sampai 05 untuk database baru dari nol.
-- Aman dijalankan ulang. Dirangkum dari repo (commit e5820da) + tahap G.

-- ################ supabase/01-dasar.sql ################
-- ===== TAHAP A (US-01 s.d. US-06): kategori + produk + RLS + bucket foto =====
create extension if not exists pgcrypto;

create table if not exists kategori (
  id uuid primary key default gen_random_uuid(),
  nama text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists produk (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  kategori_id uuid references kategori(id) on delete restrict,
  harga integer not null check (harga > 0),            -- harga grosir per slot
  harga_normal integer check (harga_normal is null or harga_normal > 0), -- US-20 harga eceran (dicoret)
  deskripsi text not null default '',
  foto_url text,                                       -- foto utama (US-01/US-29)
  foto_urls text[] not null default '{}',              -- foto tambahan (US-18)
  supplier text not null default '',                   -- supplier (US-52/US-54)
  slot_total integer not null default 0 check (slot_total >= 0),
  sisa_slot integer not null default 0 check (sisa_slot >= 0), -- K-10: tidak boleh minus
  dp_persen integer not null default 30 check (dp_persen between 10 and 100),
  badge text,                                          -- US-20: Baru / Terlaris / Hemat Grosir
  urutan integer not null default 0,                   -- US-47
  aktif boolean not null default true,                 -- US-32
  created_at timestamptz not null default now()
);
create index if not exists produk_kategori_idx on produk(kategori_id);

-- K-04: RLS aktif. Anonim hanya boleh MEMBACA; tulis hanya lewat server (service role)
alter table kategori enable row level security;
alter table produk enable row level security;
drop policy if exists "baca kategori" on kategori;
create policy "baca kategori" on kategori for select to anon, authenticated using (true);
drop policy if exists "baca produk aktif" on produk;
create policy "baca produk aktif" on produk for select to anon, authenticated using (aktif = true);

-- Bucket foto publik (upload hanya lewat server) — US-29
insert into storage.buckets (id, name, public) values ('produk-foto', 'produk-foto', true)
on conflict (id) do nothing;

-- Data awal
insert into kategori (nama, slug) values
  ('Bahan Pokok', 'bahan-pokok'), ('Minyak & Cairan', 'minyak-dan-cairan'),
  ('Kemasan Cup & Box', 'kemasan-cup-dan-box'), ('Bumbu & Saus', 'bumbu-dan-saus')
on conflict do nothing;

insert into produk (nama, kategori_id, harga, harga_normal, deskripsi, supplier, slot_total, sisa_slot, dp_persen, badge)
select 'Tepung Terigu Protein Sedang 25 kg', id, 265000, 295000, 'Karung 25 kg, cocok untuk roti, kue, dan gorengan.', 'PT Boga Sentosa', 20, 12, 30, 'Terlaris' from kategori where slug='bahan-pokok'
union all
select 'Minyak Goreng Curah 18 L', id, 310000, 340000, 'Jerigen 18 liter, minyak sawit curah.', 'CV Minyak Jaya', 10, 4, 30, 'Hemat Grosir' from kategori where slug='minyak-dan-cairan'
union all
select 'Cup Plastik 16 oz isi 1000', id, 185000, 210000, 'Cup PP bening 16 oz, 1 dus isi 1000 pcs.', 'UD Kemas Rapi', 15, 15, 30, 'Baru' from kategori where slug='kemasan-cup-dan-box';

-- ################ supabase/02-pesanan.sql ################
-- ===== TAHAP D (US-35): tabel akun UMKM & pesanan PO (diisi mulai US-51/52) =====
create table if not exists umkm_akun (
  id uuid primary key references auth.users(id) on delete cascade,  -- = ID UMKM
  nama_umkm text not null,
  nama_pemilik text not null,
  kontak text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists pesanan_po (
  id uuid primary key default gen_random_uuid(),
  kode_invoice text not null unique,
  umkm_id uuid not null references umkm_akun(id),          -- ID UMKM
  nama_umkm text not null,                                  -- nama UMKM
  produk_id uuid references produk(id) on delete set null,
  nama_produk text not null,                                -- pesan apa
  supplier text not null default '',                        -- supplier siapa
  varian text,
  jumlah integer not null check (jumlah > 0),               -- jumlah slot
  harga_satuan integer not null check (harga_satuan > 0),
  total integer not null check (total > 0),
  dp_persen integer not null,
  dp_nominal integer not null check (dp_nominal > 0),
  sisa_cod integer not null check (sisa_cod >= 0),
  status_dp text not null default 'menunggu' check (status_dp in ('menunggu','sukses','gagal','batal')),
  metode text,
  catatan_cod text not null default 'Pelunasan sisa dilakukan COD di luar aplikasi',
  created_at timestamptz not null default now(),
  dibayar_at timestamptz
);
create index if not exists pesanan_umkm_idx on pesanan_po(umkm_id, created_at desc);

-- K-04: RLS aktif TANPA policy => anon/authenticated tidak bisa baca/tulis langsung.
-- Semua akses lewat server (service role) dengan pengecekan peran/kepemilikan.
alter table umkm_akun enable row level security;
alter table pesanan_po enable row level security;

-- ################ supabase/03-lanjutan.sql ################
-- ===== TAHAP E (US-36 s.d. US-50): ulasan, klik WA, banner, pengaturan, log, varian =====
create table if not exists ulasan (
  id uuid primary key default gen_random_uuid(),
  produk_id uuid not null references produk(id) on delete cascade,
  nama text not null check (char_length(nama) between 1 and 60),
  rating integer not null check (rating between 1 and 5),
  komentar text not null check (char_length(komentar) between 5 and 500),
  tampil boolean not null default true,                       -- US-39 moderasi
  created_at timestamptz not null default now()
);
create table if not exists klik_wa (                         -- US-40: tanpa data pribadi
  id bigint generated always as identity primary key,
  produk_id uuid references produk(id) on delete set null,
  topik text not null default 'produk',
  created_at timestamptz not null default now()
);
create table if not exists banner (
  id uuid primary key default gen_random_uuid(),
  judul text not null, teks text not null default '', gambar_url text, tautan text,
  aktif boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists pengaturan (                      -- US-43: satu baris
  id integer primary key default 1 check (id = 1),
  nama text not null, wa text not null, jam_buka text not null, alamat text not null
);
create table if not exists log_admin (                       -- US-45
  id bigint generated always as identity primary key,
  admin_id uuid, admin_email text not null, aksi text not null, target text not null,
  created_at timestamptz not null default now()
);
create table if not exists produk_varian (                   -- US-48
  id uuid primary key default gen_random_uuid(),
  produk_id uuid not null references produk(id) on delete cascade,
  nama text not null, harga integer not null check (harga > 0),
  created_at timestamptz not null default now()
);

-- K-04: RLS. Publik hanya BACA data yang boleh tampil; semua tulis lewat server (service role)
alter table ulasan enable row level security;
alter table klik_wa enable row level security;
alter table banner enable row level security;
alter table pengaturan enable row level security;
alter table log_admin enable row level security;
alter table produk_varian enable row level security;
drop policy if exists "baca ulasan tampil" on ulasan;
create policy "baca ulasan tampil" on ulasan for select to anon, authenticated using (tampil = true);
drop policy if exists "baca banner aktif" on banner;
create policy "baca banner aktif" on banner for select to anon, authenticated using (aktif = true);
drop policy if exists "baca pengaturan" on pengaturan;
create policy "baca pengaturan" on pengaturan for select to anon, authenticated using (true);
drop policy if exists "baca varian" on produk_varian;
create policy "baca varian" on produk_varian for select to anon, authenticated using (true);
-- klik_wa & log_admin: tanpa policy => tertutup untuk anon

-- US-41: 5 produk dengan klik terbanyak (hanya service role)
create or replace function top_produk_klik(n integer default 5)
returns table (produk_id uuid, nama text, jumlah bigint)
language sql security definer set search_path = public as $$
  select p.id, p.nama, count(*) from klik_wa k join produk p on p.id = k.produk_id
  group by p.id, p.nama order by count(*) desc limit n
$$;
revoke all on function top_produk_klik(integer) from public, anon, authenticated;
grant execute on function top_produk_klik(integer) to service_role;

-- ################ supabase/04-po.sql ################
-- ===== TAHAP F (US-52, US-53, K-10): pengurangan slot ATOMIK saat DP sukses =====
-- Satu transaksi: kunci baris pesanan (FOR UPDATE), kurangi slot hanya bila sisa cukup.
-- Dua pembayaran serentak tidak bisa membuat slot minus (dijaga juga oleh CHECK sisa_slot >= 0).
create or replace function bayar_dp_sukses(p_pesanan uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v pesanan_po%rowtype;
begin
  select * into v from pesanan_po where id = p_pesanan for update;
  if not found then return 'tidak_ada'; end if;
  if v.status_dp <> 'menunggu' then return 'sudah_final'; end if;

  update produk set sisa_slot = sisa_slot - v.jumlah
   where id = v.produk_id and aktif = true and sisa_slot >= v.jumlah;
  if not found then
    update pesanan_po set status_dp = 'gagal' where id = p_pesanan;
    return 'slot_kurang';
  end if;

  update pesanan_po set status_dp = 'sukses', dibayar_at = now() where id = p_pesanan;
  return 'sukses';
end $$;
revoke all on function bayar_dp_sukses(uuid) from public, anon, authenticated;
grant execute on function bayar_dp_sukses(uuid) to service_role;

-- ################ supabase/05-ratelimit-hpp.sql ################
-- ===== TAHAP G (US-58, US-59): pembatas laju bersama + satuan & isi per slot =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor setelah 01 sampai 04.

-- ---------- US-59: pembatas laju bersama semua instance (K-09, K-12) ----------
create table if not exists rate_limit (
  id bigint generated always as identity primary key,
  kunci text not null,                                  -- contoh: 'login-umkm:1.2.3.4'
  dibuat timestamptz not null default now()
);
create index if not exists rate_limit_kunci_idx on rate_limit(kunci, dibuat desc);

-- K-04: RLS aktif TANPA policy => anon/authenticated tidak bisa baca/tulis langsung
alter table rate_limit enable row level security;

-- true = boleh lanjut (percobaan dicatat), false = kena batas (tidak dicatat)
create or replace function cek_rate_limit(p_kunci text, p_maks integer, p_jendela_detik integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare jumlah integer;
begin
  if p_kunci is null or length(p_kunci) = 0 or length(p_kunci) > 200
     or p_maks is null or p_maks < 1 or p_jendela_detik is null or p_jendela_detik < 1 then
    raise exception 'parameter tidak valid';
  end if;

  -- serialkan per kunci supaya dua permintaan serentak tidak lolos bersamaan
  perform pg_advisory_xact_lock(hashtext(p_kunci));

  select count(*) into jumlah from rate_limit
   where kunci = p_kunci and dibuat > now() - make_interval(secs => p_jendela_detik);
  if jumlah >= p_maks then return false; end if;

  insert into rate_limit(kunci) values (p_kunci);

  -- bersih-bersih ringan (kira-kira 1 dari 50 panggilan): hapus catatan lebih dari 1 hari
  if random() < 0.02 then
    delete from rate_limit where dibuat < now() - interval '1 day';
  end if;
  return true;
end $$;
-- SEC-E: hanya service role yang boleh memanggil
revoke all on function cek_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function cek_rate_limit(text, integer, integer) to service_role;

-- ---------- US-58: satuan dan isi per slot ----------
alter table produk add column if not exists satuan text not null default 'kg';
alter table produk add column if not exists isi_per_slot numeric;   -- boleh kosong (produk lama)

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'produk_satuan_chk') then
    alter table produk add constraint produk_satuan_chk check (satuan in ('kg','liter','butir','pcs'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'produk_isi_per_slot_chk') then
    alter table produk add constraint produk_isi_per_slot_chk check (isi_per_slot is null or isi_per_slot > 0);
  end if;
end $$;

-- Kategori baru (tanpa data produk contoh; harga nyata diisi koordinator dari admin)
insert into kategori (nama, slug) values
  ('Telur & Susu', 'telur-dan-susu'),
  ('Sayur & Buah', 'sayur-dan-buah')
on conflict do nothing;

-- ################ supabase/06-alamat-umkm.sql ################
-- ===== TAHAP H: informasi alamat dan tag Google Maps pada akun UMKM =====
alter table umkm_akun add column if not exists alamat text not null default '';
alter table umkm_akun add column if not exists maps_url text not null default '';

-- ################ supabase/07-status-kirim.sql ################
-- ===== TAHAP I: status pengiriman PO untuk sinkronisasi panel admin & dashboard UMKM =====
alter table pesanan_po add column if not exists status_kirim text not null default 'menunggu';

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'pesanan_po_status_kirim_chk') then
    alter table pesanan_po add constraint pesanan_po_status_kirim_chk
      check (status_kirim in ('menunggu', 'dipesan', 'dikirim', 'diterima'));
  end if;
end $$;

-- ################ supabase/08-surat-jalan-lunas.sql ################
-- ===== TAHAP J: konfirmasi diterima UMKM & catatan lunas COD oleh admin =====
alter table pesanan_po add column if not exists diterima_at timestamptz;
alter table pesanan_po add column if not exists cod_lunas boolean not null default false;
alter table pesanan_po add column if not exists cod_lunas_at timestamptz;

-- ################ supabase/09-refund-dokumen.sql ################
-- ===== TAHAP K: pencatatan proses & dokumen refund DP saat kuota PO tidak terpenuhi =====
alter table pesanan_po add column if not exists refund_lunas boolean not null default false;
alter table pesanan_po add column if not exists refund_at timestamptz;
alter table pesanan_po add column if not exists refund_catatan text not null default '';

-- ################ supabase/10-kode-konfirmasi-lunas.sql ################
-- ===== TAHAP L: kode konfirmasi barcode surat jalan & metode pelunasan COD =====
alter table pesanan_po add column if not exists kode_konfirmasi text;
alter table pesanan_po add column if not exists metode_lunas text;

-- ################ supabase/11-batas-po.sql ################
-- ===== TAHAP M: batas tanggal & waktu PO pada tabel produk =====
alter table produk add column if not exists batas_po timestamptz;

-- ################ supabase/12-role-supplier.sql ################
-- ===== TAHAP N: peran Supplier terpisah + verifikasi & status aktif UMKM/Supplier =====
create table if not exists supplier_akun (
  id uuid primary key references auth.users(id) on delete cascade,
  nama_supplier text not null,
  nama_pic text not null,
  kontak text not null,
  email text not null,
  alamat text not null default '',
  maps_url text not null default '',
  terverifikasi boolean not null default false,
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

alter table supplier_akun enable row level security;

alter table produk add column if not exists supplier_id uuid references supplier_akun(id) on delete set null;
create index if not exists produk_supplier_idx on produk(supplier_id);

alter table umkm_akun add column if not exists terverifikasi boolean not null default true;
alter table umkm_akun add column if not exists aktif boolean not null default true;

-- ===== TAHAP O: sistem PO & pembayaran sederhana Admin <-> Supplier (simple token) =====
create table if not exists po_supplier (
  id uuid primary key default gen_random_uuid(),
  kode_po text not null unique,
  supplier_id uuid not null references supplier_akun(id) on delete restrict,
  produk_id uuid references produk(id) on delete set null,
  nama_produk text not null,
  total_slot integer not null check (total_slot > 0),
  nominal_po integer not null check (nominal_po >= 0),
  metode_bayar text not null default '',
  status text not null default 'menunggu' check (status in ('menunggu', 'dibayar', 'selesai', 'batal')),
  token_konfirmasi text,
  dibayar_at timestamptz,
  selesai_at timestamptz,
  catatan text not null default '',
  created_at timestamptz not null default now()
);

alter table po_supplier enable row level security;
create index if not exists po_supplier_supplier_idx on po_supplier(supplier_id, created_at desc);
create index if not exists po_supplier_produk_idx on po_supplier(produk_id);

alter table pesanan_po add column if not exists po_supplier_id uuid references po_supplier(id) on delete set null;
create index if not exists pesanan_po_supplier_po_idx on pesanan_po(po_supplier_id);
