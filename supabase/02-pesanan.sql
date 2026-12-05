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
