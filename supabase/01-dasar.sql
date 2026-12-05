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
