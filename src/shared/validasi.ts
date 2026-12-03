import type { ValidationErrors } from './types.ts';

export interface ProdukInput {
  kode_produk?: unknown;
  nama_produk?: unknown;
  kategori?: unknown;
  deskripsi?: unknown;
  foto_url?: unknown;
  satuan_porsi?: unknown;
  harga_grosir?: unknown;
  harga_eceran_normal?: unknown;
  kuota_target?: unknown;
  kuota_terisi?: unknown;
  batas_po?: unknown;
  po_dibuka?: unknown;
  status_aktif?: unknown;
  catatan_supplier?: unknown;
}

export interface ParsedProduk {
  kode_produk: string;
  nama_produk: string;
  kategori: string;
  deskripsi: string | null;
  foto_url: string | null;
  satuan_porsi: string;
  harga_grosir: number;
  harga_eceran_normal: number | null;
  kuota_target: number;
  kuota_terisi: number;
  batas_po: string | null;
  po_dibuka: boolean;
  status_aktif: boolean;
  catatan_supplier: string | null;
}

function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isSafeFotoUrl(val: string): boolean {
  if (val.startsWith('/uploads/') || val.startsWith('/src/assets/')) {
    return !val.includes('..');
  }
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validasiProduk(input: ProdukInput): {
  valid: boolean;
  errors: ValidationErrors;
  parsed: ParsedProduk | null;
} {
  const errors: ValidationErrors = {};

  const kode_produk = typeof input.kode_produk === 'string' ? input.kode_produk.trim().toUpperCase() : '';
  if (!kode_produk) {
    errors.kode_produk = 'Kode produk wajib diisi (contoh: GB-004).';
  } else if (kode_produk.length > 30) {
    errors.kode_produk = 'Kode produk maksimal 30 karakter.';
  }

  const nama_produk = typeof input.nama_produk === 'string' ? input.nama_produk.trim() : '';
  if (!nama_produk) {
    errors.nama_produk = 'Nama bahan baku wajib diisi.';
  } else if (nama_produk.length > 160) {
    errors.nama_produk = 'Nama bahan baku maksimal 160 karakter.';
  }

  const kategoriRaw = typeof input.kategori === 'string' ? input.kategori.trim() : '';
  const kategori = kategoriRaw || 'Umum';
  if (kategori.length > 60) {
    errors.kategori = 'Kategori maksimal 60 karakter.';
  }

  const satuan_porsi = typeof input.satuan_porsi === 'string' ? input.satuan_porsi.trim() : '';
  if (!satuan_porsi) {
    errors.satuan_porsi = 'Satuan porsi wajib diisi (contoh: 1 Pack (100 pcs)).';
  } else if (satuan_porsi.length > 80) {
    errors.satuan_porsi = 'Satuan porsi maksimal 80 karakter.';
  }

  const hargaGrosirNum = Number(input.harga_grosir);
  if (
    input.harga_grosir === '' ||
    input.harga_grosir === null ||
    input.harga_grosir === undefined ||
    !Number.isFinite(hargaGrosirNum)
  ) {
    errors.harga_grosir = 'Harga patungan grosir harus berupa angka.';
  } else if (hargaGrosirNum < 0) {
    errors.harga_grosir = 'Harga tidak boleh negatif.';
  }

  let harga_eceran_normal: number | null = null;
  if (
    input.harga_eceran_normal !== '' &&
    input.harga_eceran_normal !== null &&
    input.harga_eceran_normal !== undefined
  ) {
    const eceranNum = Number(input.harga_eceran_normal);
    if (!Number.isFinite(eceranNum)) {
      errors.harga_eceran_normal = 'Harga eceran harus berupa angka.';
    } else if (eceranNum < 0) {
      errors.harga_eceran_normal = 'Harga tidak boleh negatif.';
    } else if (Number.isFinite(hargaGrosirNum) && eceranNum < hargaGrosirNum) {
      errors.harga_eceran_normal = 'Harga eceran pembanding tidak boleh lebih kecil dari harga patungan.';
    } else {
      harga_eceran_normal = Math.round(eceranNum);
    }
  }

  const kuotaTargetNum = Number(input.kuota_target);
  if (
    input.kuota_target === '' ||
    input.kuota_target === null ||
    input.kuota_target === undefined ||
    !Number.isInteger(kuotaTargetNum) ||
    kuotaTargetNum <= 0
  ) {
    errors.kuota_target = 'Kuota target harus bilangan bulat lebih dari 0.';
  }

  const kuotaTerisiRaw =
    input.kuota_terisi === '' || input.kuota_terisi === null || input.kuota_terisi === undefined
      ? 0
      : Number(input.kuota_terisi);
  if (!Number.isInteger(kuotaTerisiRaw) || kuotaTerisiRaw < 0) {
    errors.kuota_terisi = 'Kuota terisi harus bilangan bulat minimal 0.';
  } else if (Number.isInteger(kuotaTargetNum) && kuotaTargetNum > 0 && kuotaTerisiRaw > kuotaTargetNum) {
    errors.kuota_terisi = 'Kuota terisi tidak boleh melebihi kuota target.';
  }

  let batas_po: string | null = null;
  if (typeof input.batas_po === 'string' && input.batas_po.trim() !== '') {
    const trimmedDate = input.batas_po.trim();
    if (!isValidIsoDate(trimmedDate)) {
      errors.batas_po = 'Tanggal batas PO harus tanggal valid (YYYY-MM-DD).';
    } else {
      batas_po = trimmedDate;
    }
  }

  let foto_url: string | null = null;
  if (typeof input.foto_url === 'string' && input.foto_url.trim() !== '') {
    const trimmedFoto = input.foto_url.trim();
    if (!isSafeFotoUrl(trimmedFoto)) {
      errors.foto_url = 'URL foto tidak valid.';
    } else {
      foto_url = trimmedFoto;
    }
  }

  const deskripsi =
    typeof input.deskripsi === 'string' && input.deskripsi.trim() !== ''
      ? input.deskripsi.trim()
      : null;

  const catatan_supplier =
    typeof input.catatan_supplier === 'string' && input.catatan_supplier.trim() !== ''
      ? input.catatan_supplier.trim()
      : null;

  const po_dibuka =
    typeof input.po_dibuka === 'boolean'
      ? input.po_dibuka
      : input.po_dibuka === 'false' || input.po_dibuka === 0
      ? false
      : true;

  const status_aktif =
    typeof input.status_aktif === 'boolean'
      ? input.status_aktif
      : input.status_aktif === 'false' || input.status_aktif === 0
      ? false
      : true;

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, parsed: null };
  }

  return {
    valid: true,
    errors: {},
    parsed: {
      kode_produk,
      nama_produk,
      kategori,
      deskripsi,
      foto_url,
      satuan_porsi,
      harga_grosir: Math.round(hargaGrosirNum),
      harga_eceran_normal,
      kuota_target: kuotaTargetNum,
      kuota_terisi: kuotaTerisiRaw,
      batas_po,
      po_dibuka,
      status_aktif,
      catatan_supplier,
    },
  };
}

export function validasiPasswordBaru(password: string): string | null {
  if (typeof password !== 'string' || password.length < 12) {
    return 'Password baru minimal 12 karakter.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password baru harus berisi kombinasi huruf dan angka.';
  }
  return null;
}
