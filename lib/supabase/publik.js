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

export function normalisasiUrlSupabase(rawUrl) {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    const cleanPath = parsed.pathname
      .replace(/\/(rest|auth|storage)\/v1\/?$/i, '')
      .replace(/\/+$/, '');
    return `${parsed.origin}${cleanPath}`;
  } catch {
    return '';
  }
}

export function bacaKonfigurasiSupabase() {
  const url = normalisasiUrlSupabase(process.env.SUPABASE_URL);
  const key = (process.env.SUPABASE_PUBLISHABLE_KEY || '').trim();
  return { url, key };
}

export function isSupabaseTerkonfigurasi() {
  const { url, key } = bacaKonfigurasiSupabase();
  return Boolean(url && key);
}

export function klienPublik() {
  const { url, key } = bacaKonfigurasiSupabase();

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
