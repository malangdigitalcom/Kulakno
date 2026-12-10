-- ===== TAHAP M: batas tanggal & waktu PO pada tabel produk =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor bila kolom batas_po belum ada.

alter table produk add column if not exists batas_po timestamptz;
