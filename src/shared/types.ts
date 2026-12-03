export type StatusPo = 'dibuka' | 'penuh' | 'ditutup';

export interface ProdukPublik {
  id: number;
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
  created_at: string;
}

export interface ProdukAdmin extends ProdukPublik {
  catatan_supplier: string | null;
}

export interface RingkasanDashboard {
  totalProduk: number;
  poDibuka: number;
  poPenuh: number;
  segeraTutup: number;
}

export interface AppConfigPublik {
  namaAplikasi: string;
  wilayah: string;
  whatsappNumber: string | null;
  whatsappConfigured: boolean;
}

export type ValidationErrors = Record<string, string>;
