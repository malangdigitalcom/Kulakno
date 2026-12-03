export function hariIni() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function sisaKuota(produk) {
  return Math.max(0, Number(produk.kuota_target) - Number(produk.kuota_terisi));
}

export function statusPo(produk, hari = hariIni()) {
  if (sisaKuota(produk) <= 0) {
    return 'penuh';
  }
  if (!produk.po_dibuka) {
    return 'ditutup';
  }
  if (produk.batas_po && String(produk.batas_po) < hari) {
    return 'ditutup';
  }
  return 'dibuka';
}

export function selisihHariPo(batasPo, hari = hariIni()) {
  if (!batasPo) return null;
  const target = new Date(`${batasPo}T00:00:00+07:00`).getTime();
  const current = new Date(`${hari}T00:00:00+07:00`).getTime();
  if (Number.isNaN(target) || Number.isNaN(current)) return null;
  return Math.round((target - current) / (1000 * 60 * 60 * 24));
}

export function hitungTotal(produk, jumlah) {
  const qty = Math.max(0, Math.floor(jumlah));
  return qty * Number(produk.harga_grosir);
}

export function hitungHemat(produk, jumlah) {
  if (
    produk.harga_eceran_normal === null ||
    produk.harga_eceran_normal === undefined ||
    Number(produk.harga_eceran_normal) <= Number(produk.harga_grosir)
  ) {
    return null;
  }
  const qty = Math.max(0, Math.floor(jumlah));
  return qty * (Number(produk.harga_eceran_normal) - Number(produk.harga_grosir));
}

export function formatRupiah(nominal) {
  const n = Number(nominal);
  const safe = Number.isFinite(n) ? Math.round(n) : 0;
  return `Rp${new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(safe)}`;
}

export function formatTanggalSingkat(isoDate) {
  if (!isoDate) return 'Tanpa batas waktu';
  const date = new Date(`${isoDate}T00:00:00+07:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTanggalPendek(isoDate) {
  if (!isoDate) return 'Fleksibel';
  const date = new Date(`${isoDate}T00:00:00+07:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function buatPesanWa(produk, jumlah) {
  const total = hitungTotal(produk, jumlah);
  return [
    'Halo Admin Kulakno, saya ingin ikut patungan:',
    `Kode Produk: ${produk.kode_produk}`,
    `Nama Bahan Baku: ${produk.nama_produk}`,
    `Satuan Porsi: ${produk.satuan_porsi}`,
    `Jumlah Porsi: ${jumlah}`,
    `Total Estimasi Tagihan: ${formatRupiah(total)}`,
  ].join('\n');
}

export function buatTautanWa(produk, jumlah, nomorWa) {
  const cleanPhone = String(nomorWa || '').replace(/[^\d]/g, '');
  const pesan = buatPesanWa(produk, jumlah);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(pesan)}`;
}
