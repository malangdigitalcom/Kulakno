-- ===== TAHAP N: peran Supplier terpisah + verifikasi & status aktif UMKM/Supplier =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor setelah 01 sampai 11.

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

-- K-04: RLS aktif TANPA policy => anon/authenticated tidak bisa baca/tulis langsung
alter table supplier_akun enable row level security;

alter table produk add column if not exists supplier_id uuid references supplier_akun(id) on delete set null;
create index if not exists produk_supplier_idx on produk(supplier_id);

alter table umkm_akun add column if not exists terverifikasi boolean not null default true;
alter table umkm_akun add column if not exists aktif boolean not null default true;
