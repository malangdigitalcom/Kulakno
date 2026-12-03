import { createClient } from '@supabase/supabase-js';

// Daftar kolom publik eksplisit (catatan_supplier TIDAK PERNAH disertakan)
export const KOLOM_PUBLIK = [
  'id',
  'kode_produk',
  'nama_produk',
  'kategori',
  'deskripsi',
  'foto_url',
  'satuan_porsi',
  'harga_grosir',
  'harga_eceran_normal',
  'kuota_target',
  'kuota_terisi',
  'batas_po',
  'po_dibuka',
  'status_aktif',
  'created_at',
].join(', ');

export function klienPublik() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error('Konfigurasi SUPABASE_URL atau SUPABASE_PUBLISHABLE_KEY belum diatur.');
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
