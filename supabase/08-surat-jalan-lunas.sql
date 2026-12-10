-- ===== TAHAP J: konfirmasi diterima UMKM & catatan lunas COD oleh admin =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor setelah 01 sampai 07.

alter table pesanan_po add column if not exists diterima_at timestamptz;
alter table pesanan_po add column if not exists cod_lunas boolean not null default false;
alter table pesanan_po add column if not exists cod_lunas_at timestamptz;
