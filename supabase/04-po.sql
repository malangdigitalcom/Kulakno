-- ===== TAHAP F (US-52, US-53, K-10): pengurangan slot ATOMIK saat DP sukses =====
-- Satu transaksi: kunci baris pesanan (FOR UPDATE), kurangi slot hanya bila sisa cukup.
-- Dua pembayaran serentak tidak bisa membuat slot minus (dijaga juga oleh CHECK sisa_slot >= 0).
create or replace function bayar_dp_sukses(p_pesanan uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v pesanan_po%rowtype;
begin
  select * into v from pesanan_po where id = p_pesanan for update;
  if not found then return 'tidak_ada'; end if;
  if v.status_dp <> 'menunggu' then return 'sudah_final'; end if;

  update produk set sisa_slot = sisa_slot - v.jumlah
   where id = v.produk_id and aktif = true and sisa_slot >= v.jumlah;
  if not found then
    update pesanan_po set status_dp = 'gagal' where id = p_pesanan;
    return 'slot_kurang';
  end if;

  update pesanan_po set status_dp = 'sukses', dibayar_at = now() where id = p_pesanan;
  return 'sukses';
end $$;
revoke all on function bayar_dp_sukses(uuid) from public, anon, authenticated;
grant execute on function bayar_dp_sukses(uuid) to service_role;
