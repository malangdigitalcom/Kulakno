function isValidIsoDate(val) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const [y, m, d] = val.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function validasiProduk(input) {
  const errors = {};

  const kode_produk =
    typeof input.kode_produk === 'string'
      ? input.kode_produk.trim().toUpperCase()
      : '';
  if (!kode_produk) {
    errors.kode_produk = 'Kode produk wajib diisi (contoh: GB-004).';
  } else if (kode_produk.length > 30) {
    errors.kode_produk = 'Kode produk maksimal 30 karakter.';
  }

  const nama_produk =
    typeof input.nama_produk === 'string' ? input.nama_produk.trim() : '';
  if (!nama_produk) {
    errors.nama_produk = 'Nama bahan baku wajib diisi.';
  } else if (nama_produk.length > 160) {
    errors.nama_produk = 'Nama bahan baku maksimal 160 karakter.';
  }

  const kategoriRaw =
    typeof input.kategori === 'string' ? input.kategori.trim() : '';
  const kategori = kategoriRaw || 'Umum';
  if (kategori.length > 60) {
    errors.kategori = 'Kategori maksimal 60 karakter.';
  }

  const satuan_porsi =
    typeof input.satuan_porsi === 'string' ? input.satuan_porsi.trim() : '';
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

  let harga_eceran_normal = null;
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
      errors.harga_eceran_normal =
        'Harga eceran pembanding tidak boleh lebih kecil dari harga patungan.';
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
    input.kuota_terisi === '' ||
    input.kuota_terisi === null ||
    input.kuota_terisi === undefined
      ? 0
      : Number(input.kuota_terisi);
  if (!Number.isInteger(kuotaTerisiRaw) || kuotaTerisiRaw < 0) {
    errors.kuota_terisi = 'Kuota terisi harus bilangan bulat minimal 0.';
  } else if (
    Number.isInteger(kuotaTargetNum) &&
    kuotaTargetNum > 0 &&
    kuotaTerisiRaw > kuotaTargetNum
  ) {
    errors.kuota_terisi = 'Kuota terisi tidak boleh melebihi kuota target.';
  }

  let batas_po = null;
  if (typeof input.batas_po === 'string' && input.batas_po.trim() !== '') {
    const trimmedDate = input.batas_po.trim();
    if (!isValidIsoDate(trimmedDate)) {
      errors.batas_po = 'Tanggal batas PO harus tanggal valid (YYYY-MM-DD).';
    } else {
      batas_po = trimmedDate;
    }
  }

  let foto_url = null;
  if (typeof input.foto_url === 'string' && input.foto_url.trim() !== '') {
    const trimmedFoto = input.foto_url.trim();
    try {
      const parsedUrl = new URL(trimmedFoto);
      if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
        foto_url = trimmedFoto;
      } else {
        errors.foto_url = 'URL foto tidak valid.';
      }
    } catch {
      if (
        trimmedFoto.startsWith('/') &&
        !trimmedFoto.startsWith('//') &&
        !trimmedFoto.includes('..') &&
        !trimmedFoto.includes('\\')
      ) {
        foto_url = trimmedFoto;
      } else {
        errors.foto_url = 'URL foto tidak valid.';
      }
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
    input.po_dibuka === true ||
    input.po_dibuka === 'true' ||
    input.po_dibuka === 'on';

  const status_aktif =
    input.status_aktif === true ||
    input.status_aktif === 'true' ||
    input.status_aktif === 'on';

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

export function validasiFoto(file) {
  if (!file || typeof file.size !== 'number' || file.size === 0) {
    return 'Berkas foto tidak boleh kosong.';
  }
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return 'Foto harus berformat JPEG, PNG, atau WebP.';
  }
  if (file.size > 2 * 1024 * 1024) {
    return 'Ukuran foto maksimal 2 MB.';
  }
  return null;
}

export function deteksiTipeFotoDariBytes(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }

  return null;
}

export function ekstrakPathFotoStorage(fotoUrl) {
  if (!fotoUrl || typeof fotoUrl !== 'string') return null;
  const marker = '/storage/v1/object/public/produk-foto/';
  try {
    const parsed = new URL(fotoUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;
    const decoded = decodeURIComponent(parsed.pathname.slice(idx + marker.length));
    if (!/^[a-zA-Z0-9._-]+$/.test(decoded) || decoded.includes('..')) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function validasiPasswordBaru(password) {
  if (typeof password !== 'string' || password.length < 12) {
    return 'Password baru minimal 12 karakter.';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password baru harus berisi kombinasi huruf dan angka.';
  }
  return null;
}
