-- ===== TAHAP I: status pengiriman PO untuk sinkronisasi panel admin & dashboard UMKM =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor setelah 01 sampai 06.

alter table pesanan_po add column if not exists status_kirim text not null default 'menunggu';

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'pesanan_po_status_kirim_chk') then
    alter table pesanan_po add constraint pesanan_po_status_kirim_chk
      check (status_kirim in ('menunggu', 'dipesan', 'dikirim', 'diterima'));
  end if;
end $$;
