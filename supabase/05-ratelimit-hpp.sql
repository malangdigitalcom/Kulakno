-- ===== TAHAP G (US-58, US-59): pembatas laju bersama + satuan & isi per slot =====
-- Aman dijalankan ulang. Jalankan di Supabase > SQL Editor setelah 01 sampai 04.

-- ---------- US-59: pembatas laju bersama semua instance (K-09, K-12) ----------
create table if not exists rate_limit (
  id bigint generated always as identity primary key,
  kunci text not null,                                  -- contoh: 'login-umkm:1.2.3.4'
  dibuat timestamptz not null default now()
);
create index if not exists rate_limit_kunci_idx on rate_limit(kunci, dibuat desc);

-- K-04: RLS aktif TANPA policy => anon/authenticated tidak bisa baca/tulis langsung
alter table rate_limit enable row level security;

-- true = boleh lanjut (percobaan dicatat), false = kena batas (tidak dicatat)
create or replace function cek_rate_limit(p_kunci text, p_maks integer, p_jendela_detik integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare jumlah integer;
begin
  if p_kunci is null or length(p_kunci) = 0 or length(p_kunci) > 200
     or p_maks is null or p_maks < 1 or p_jendela_detik is null or p_jendela_detik < 1 then
    raise exception 'parameter tidak valid';
  end if;

  -- serialkan per kunci supaya dua permintaan serentak tidak lolos bersamaan
  perform pg_advisory_xact_lock(hashtext(p_kunci));

  select count(*) into jumlah from rate_limit
   where kunci = p_kunci and dibuat > now() - make_interval(secs => p_jendela_detik);
  if jumlah >= p_maks then return false; end if;

  insert into rate_limit(kunci) values (p_kunci);

  -- bersih-bersih ringan (kira-kira 1 dari 50 panggilan): hapus catatan lebih dari 1 hari
  if random() < 0.02 then
    delete from rate_limit where dibuat < now() - interval '1 day';
  end if;
  return true;
end $$;
-- SEC-E: hanya service role yang boleh memanggil
revoke all on function cek_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function cek_rate_limit(text, integer, integer) to service_role;

-- ---------- US-58: satuan dan isi per slot ----------
alter table produk add column if not exists satuan text not null default 'kg';
alter table produk add column if not exists isi_per_slot numeric;   -- boleh kosong (produk lama)

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'produk_satuan_chk') then
    alter table produk add constraint produk_satuan_chk check (satuan in ('kg','liter','butir','pcs'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'produk_isi_per_slot_chk') then
    alter table produk add constraint produk_isi_per_slot_chk check (isi_per_slot is null or isi_per_slot > 0);
  end if;
end $$;

-- Kategori baru (tanpa data produk contoh; harga nyata diisi koordinator dari admin)
insert into kategori (nama, slug) values
  ('Telur & Susu', 'telur-dan-susu'),
  ('Sayur & Buah', 'sayur-dan-buah')
on conflict do nothing;
