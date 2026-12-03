function tanggalRelatif(hariTambah) {
  const dt = new Date();
  dt.setDate(dt.getDate() + hariTambah);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dt);
}

// Data contoh dipakai otomatis hanya sebelum SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY diisi di .env.local
export const DATA_CONTOH = [
  {
    id: 1,
    kode_produk: 'GB-001',
    nama_produk: 'Cup Plastik PP 14/16 oz Polos + Tutup',
    kategori: 'Kemasan',
    deskripsi:
      'Cup plastik polos tebal dengan tutup datar untuk minuman es kopi, teh, dan boba. Cocok untuk kafe dan kedai minuman. Data simulasi.',
    foto_url: null,
    satuan_porsi: '1 Pack (100 pcs)',
    harga_grosir: 24000,
    harga_eceran_normal: 30000,
    kuota_target: 10,
    kuota_terisi: 4,
    batas_po: tanggalRelatif(14),
    po_dibuka: true,
    status_aktif: true,
  },
  {
    id: 2,
    kode_produk: 'GB-002',
    nama_produk: 'Paper Cup 8-9 oz Polos (Minuman Panas) + Tutup',
    kategori: 'Kemasan',
    deskripsi:
      'Paper cup tahan panas lengkap dengan tutup untuk kopi tubruk, cappuccino, dan teh hangat. Data simulasi.',
    foto_url: null,
    satuan_porsi: '1 Pack (50 pcs)',
    harga_grosir: 22000,
    harga_eceran_normal: 27000,
    kuota_target: 20,
    kuota_terisi: 16,
    batas_po: tanggalRelatif(14),
    po_dibuka: true,
    status_aktif: true,
  },
  {
    id: 3,
    kode_produk: 'GB-003',
    nama_produk: 'Biji Kopi Sangrai House Blend Robusta-Arabika',
    kategori: 'Kopi',
    deskripsi:
      'Campuran biji kopi sangrai medium-dark untuk espresso susu kekinian dan kopi warkop Malang. Data simulasi.',
    foto_url: null,
    satuan_porsi: '1 Kemasan (1 kg)',
    harga_grosir: 62000,
    harga_eceran_normal: 75000,
    kuota_target: 15,
    kuota_terisi: 6,
    batas_po: tanggalRelatif(10),
    po_dibuka: true,
    status_aktif: true,
  },
  {
    id: 4,
    kode_produk: 'GB-004',
    nama_produk: 'Gula Aren Cair Murni Kemasan Jerigen',
    kategori: 'Pemanis',
    deskripsi:
      'Gula aren cair siap tuang untuk es kopi susu dan jajanan manis tanpa perlu merebus ulang. Data simulasi.',
    foto_url: null,
    satuan_porsi: '1 Jerigen (5 kg)',
    harga_grosir: 82000,
    harga_eceran_normal: 98000,
    kuota_target: 12,
    kuota_terisi: 5,
    batas_po: tanggalRelatif(7),
    po_dibuka: true,
    status_aktif: true,
  },
  {
    id: 5,
    kode_produk: 'GB-005',
    nama_produk: 'Susu UHT Full Cream Karton Kafe',
    kategori: 'Susu & Krimer',
    deskripsi:
      'Susu UHT full cream untuk campuran minuman kafe dan olahan dessert usaha kuliner. Data simulasi.',
    foto_url: null,
    satuan_porsi: '1 Karton (12 x 1 L)',
    harga_grosir: 198000,
    harga_eceran_normal: 228000,
    kuota_target: 10,
    kuota_terisi: 10,
    batas_po: tanggalRelatif(5),
    po_dibuka: true,
    status_aktif: true,
  },
];
