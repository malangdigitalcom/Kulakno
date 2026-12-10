-- ===== TAHAP L: kode konfirmasi barcode surat jalan & metode pelunasan COD =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor setelah 01 sampai 09.

alter table pesanan_po add column if not exists kode_konfirmasi text;
alter table pesanan_po add column if not exists metode_lunas text;
