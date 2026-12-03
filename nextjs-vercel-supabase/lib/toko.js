export const NAMA_APLIKASI = 'Kulakno';
export const WILAYAH_LAYANAN = 'Malang Raya';

export function getNomorWaAdmin() {
  const raw = (process.env.ADMIN_WHATSAPP_NUMBER || '').trim();
  if (!raw || raw.toLowerCase() === 'belum dikonfirmasi') {
    return 'belum dikonfirmasi';
  }
  const digits = raw.replace(/[^\d]/g, '');
  return digits.length >= 8 ? digits : 'belum dikonfirmasi';
}

export function isWaAdminTerkonfirmasi(nomorWa) {
  return Boolean(nomorWa && nomorWa !== 'belum dikonfirmasi' && /^\d{8,}$/.test(nomorWa));
}
