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
