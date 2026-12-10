-- ===== TAHAP H: informasi alamat dan tag Google Maps pada akun UMKM =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor setelah 01 sampai 05.

alter table umkm_akun add column if not exists alamat text not null default '';
alter table umkm_akun add column if not exists maps_url text not null default '';
