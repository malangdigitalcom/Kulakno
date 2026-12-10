-- ===== TAHAP O: sistem PO & pembayaran sederhana Admin <-> Supplier (simple token) =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor setelah 01 sampai 12.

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

-- K-04: RLS aktif TANPA policy => anon/authenticated tidak bisa baca/tulis langsung
alter table po_supplier enable row level security;
create index if not exists po_supplier_supplier_idx on po_supplier(supplier_id, created_at desc);
create index if not exists po_supplier_produk_idx on po_supplier(produk_id);

alter table pesanan_po add column if not exists po_supplier_id uuid references po_supplier(id) on delete set null;
create index if not exists pesanan_po_supplier_po_idx on pesanan_po(po_supplier_id);
