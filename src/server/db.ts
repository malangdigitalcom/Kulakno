import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hariIni } from '../shared/hitung.ts';
import type { ProdukAdmin, ProdukPublik } from '../shared/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'kulakno.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS produk (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    kode_produk         TEXT NOT NULL UNIQUE,
    nama_produk         TEXT NOT NULL CHECK (length(trim(nama_produk)) > 0),
    kategori            TEXT NOT NULL DEFAULT 'Umum',
    deskripsi           TEXT,
    foto_url            TEXT,
    satuan_porsi        TEXT NOT NULL,
    harga_grosir        INTEGER NOT NULL CHECK (harga_grosir >= 0),
    harga_eceran_normal INTEGER CHECK (harga_eceran_normal IS NULL OR harga_eceran_normal >= 0),
    kuota_target        INTEGER NOT NULL CHECK (kuota_target > 0),
    kuota_terisi        INTEGER NOT NULL DEFAULT 0 CHECK (kuota_terisi >= 0),
    batas_po            TEXT,
    po_dibuka           INTEGER NOT NULL DEFAULT 1,
    status_aktif        INTEGER NOT NULL DEFAULT 1,
    catatan_supplier    TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now')),
    CHECK (kuota_terisi <= kuota_target),
    CHECK (harga_eceran_normal IS NULL OR harga_eceran_normal >= harga_grosir)
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id                   INTEGER PRIMARY KEY AUTOINCREMENT,
    email                TEXT NOT NULL UNIQUE,
    password_hash        TEXT NOT NULL,
    must_change_password INTEGER NOT NULL DEFAULT 0,
    created_at           TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at           TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    jti        TEXT PRIMARY KEY,
    admin_id   INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    revoked    INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
  );
`);

function addDays(baseIso: string, days: number): string {
  const dt = new Date(`${baseIso}T00:00:00+07:00`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dt);
}

// Explicit column lists — never use SELECT * on public queries
export const PUBLIC_COLUMNS = [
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

export const ADMIN_COLUMNS = `${PUBLIC_COLUMNS}, catatan_supplier`;

interface RawProdukRow {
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
  po_dibuka: number;
  status_aktif: number;
  created_at: string;
  catatan_supplier?: string | null;
}

export function mapProdukPublik(row: RawProdukRow): ProdukPublik {
  return {
    id: row.id,
    kode_produk: row.kode_produk,
    nama_produk: row.nama_produk,
    kategori: row.kategori,
    deskripsi: row.deskripsi,
    foto_url: row.foto_url,
    satuan_porsi: row.satuan_porsi,
    harga_grosir: Number(row.harga_grosir),
    harga_eceran_normal:
      row.harga_eceran_normal === null || row.harga_eceran_normal === undefined
        ? null
        : Number(row.harga_eceran_normal),
    kuota_target: Number(row.kuota_target),
    kuota_terisi: Number(row.kuota_terisi),
    batas_po: row.batas_po,
    po_dibuka: Boolean(row.po_dibuka),
    status_aktif: Boolean(row.status_aktif),
    created_at: row.created_at,
  };
}

export function mapProdukAdmin(row: RawProdukRow): ProdukAdmin {
  return {
    ...mapProdukPublik(row),
    catatan_supplier: row.catatan_supplier ?? null,
  };
}

export function seedInitialProductsIfEmpty(): void {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM produk').get() as { cnt: number };
  if (countRow.cnt > 0) return;

  const today = hariIni();
  const seeds = [
    {
      kode_produk: 'GB-001',
      nama_produk: 'Cup Plastik PP 14/16 oz Polos + Tutup Datar',
      kategori: 'Kemasan',
      deskripsi:
        'Cup plastik PP bening tebal siap pakai beserta tutup datar rapat untuk minuman dingin kafe dan warkop. Data simulasi untuk uji katalog.',
      foto_url: '/src/assets/images/product_plastic_cup_1796302859884.jpg',
      satuan_porsi: '1 Pack (100 pcs)',
      harga_grosir: 24000,
      harga_eceran_normal: 30000,
      kuota_target: 20,
      kuota_terisi: 14,
      batas_po: addDays(today, 2),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — grosir kemasan area Karangploso, modal simulasi Rp21.500/pack.',
    },
    {
      kode_produk: 'GB-002',
      nama_produk: 'Paper Cup 8-9 oz Polos + Tutup Hitam (Minuman Panas)',
      kategori: 'Kemasan',
      deskripsi:
        'Gelas kertas tahan panas berlapis aman untuk kopi tubruk, latte panas, atau teh hangat. Sudah termasuk tutup rapat anti tumpah. Data simulasi.',
      foto_url: '/src/assets/images/product_paper_cup_1796302861162.jpg',
      satuan_porsi: '1 Pack (50 pcs)',
      harga_grosir: 22000,
      harga_eceran_normal: 27000,
      kuota_target: 20,
      kuota_terisi: 8,
      batas_po: addDays(today, 10),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — distributor kertas Blimbing, modal simulasi Rp19.500/pack.',
    },
    {
      kode_produk: 'GB-003',
      nama_produk: 'Biji Kopi Sangrai House Blend Robusta-Arabika Malang',
      kategori: 'Kopi',
      deskripsi:
        'Campuran biji kopi sangrai medium-dark berkarakter seimbang untuk es kopi susu kekinian maupun seduhan tubruk warkop. Data simulasi.',
      foto_url: '/src/assets/images/product_coffee_beans_1796302861387.jpg',
      satuan_porsi: '1 Kemasan (1 kg)',
      harga_grosir: 62000,
      harga_eceran_normal: 75000,
      kuota_target: 15,
      kuota_terisi: 13,
      batas_po: addDays(today, 1),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — roastery Dampit, modal simulasi Rp56.000/kg.',
    },
    {
      kode_produk: 'GB-004',
      nama_produk: 'Gula Aren Cair Kekentalan Standar Kafe',
      kategori: 'Pemanis & Sirup',
      deskripsi:
        'Gula aren cair murni bertekstur konsisten, mudah larut di minuman dingin maupun panas untuk es kopi susu gula aren. Data simulasi.',
      foto_url: '/src/assets/images/product_palm_sugar_1796302862039.jpg',
      satuan_porsi: '1 Jerigen (5 liter)',
      harga_grosir: 85000,
      harga_eceran_normal: 105000,
      kuota_target: 12,
      kuota_terisi: 7,
      batas_po: addDays(today, 7),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — perajin gula aren Blitar, modal simulasi Rp76.000/jerigen.',
    },
    {
      kode_produk: 'GB-005',
      nama_produk: 'Susu UHT Full Cream Karton Kafe (12 x 1 Liter)',
      kategori: 'Susu & Krimer',
      deskripsi:
        'Paket patungan satu karton susu UHT full cream untuk kebutuhan harian kedai kopi, dessert, dan katering. Data simulasi.',
      foto_url: null,
      satuan_porsi: '1 Karton (12 x 1 L)',
      harga_grosir: 198000,
      harga_eceran_normal: 228000,
      kuota_target: 25,
      kuota_terisi: 19,
      batas_po: addDays(today, 5),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — agen susu Lowokwaru, modal simulasi Rp189.000/karton.',
    },
    {
      kode_produk: 'GB-006',
      nama_produk: 'Krimer Nabati Bubuk Non-Dairy Bag 1 kg',
      kategori: 'Susu & Krimer',
      deskripsi:
        'Krimer bubuk larut cepat untuk minuman teh tarik, boba, dan es kopi susu ekonomis di warkop maupun kedai. Data simulasi.',
      foto_url: null,
      satuan_porsi: '1 Pack (1 kg)',
      harga_grosir: 32000,
      harga_eceran_normal: 39000,
      kuota_target: 30,
      kuota_terisi: 12,
      batas_po: addDays(today, 12),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — grosir bahan kue Klojen, modal simulasi Rp28.500/kg.',
    },
    {
      kode_produk: 'GB-007',
      nama_produk: 'Sedotan Plastik Bungkus Kertas Higienis Hitam 6 mm',
      kategori: 'Kemasan',
      deskripsi:
        'Sedotan steril terbungkus kertas satuan berwarna hitam polos untuk minuman dingin takeaway. Data simulasi.',
      foto_url: null,
      satuan_porsi: '1 Pack (500 pcs)',
      harga_grosir: 19500,
      harga_eceran_normal: 25000,
      kuota_target: 20,
      kuota_terisi: 5,
      batas_po: addDays(today, 14),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — gudang Pakisaji, modal simulasi Rp16.500/pack.',
    },
    {
      kode_produk: 'GB-008',
      nama_produk: 'Minyak Goreng Sawit Jerigen Resto 18 Liter',
      kategori: 'Bahan Dapur',
      deskripsi:
        'Minyak goreng jernih kemasan jerigen 18 liter untuk dapur katering, warung makan, dan gorengan. Data simulasi.',
      foto_url: null,
      satuan_porsi: '1 Jerigen (18 liter)',
      harga_grosir: 288000,
      harga_eceran_normal: 315000,
      kuota_target: 10,
      kuota_terisi: 10,
      batas_po: addDays(today, 6),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — agen sembako Gadang, batch pertama sudah penuh.',
    },
    {
      kode_produk: 'GB-009',
      nama_produk: 'Kotak Makan Kraft Laminasi M (Food Grade)',
      kategori: 'Kemasan',
      deskripsi:
        'Lunch box kertas kraft tahan minyak ukuran sedang untuk katering nasi kotak dan rice bowl. Data simulasi.',
      foto_url: null,
      satuan_porsi: '1 Pack (100 pcs)',
      harga_grosir: 68000,
      harga_eceran_normal: 82000,
      kuota_target: 15,
      kuota_terisi: 9,
      batas_po: addDays(today, -2),
      po_dibuka: 1,
      status_aktif: 1,
      catatan_supplier: 'Data simulasi — percetakan Singosari, jadwal PO periode lalu selesai.',
    },
    {
      kode_produk: 'GB-010',
      nama_produk: 'Bubuk Matcha Latte Premix 1 kg (Arsip Uji)',
      kategori: 'Minuman Bubuk',
      deskripsi:
        'Bubuk minuman rasa matcha untuk menu minuman dingin dan panas. Status nonaktif untuk contoh arsip admin.',
      foto_url: null,
      satuan_porsi: '1 Pack (1 kg)',
      harga_grosir: 74000,
      harga_eceran_normal: 88000,
      kuota_target: 10,
      kuota_terisi: 2,
      batas_po: addDays(today, 9),
      po_dibuka: 1,
      status_aktif: 0,
      catatan_supplier: 'Data simulasi — arsip nonaktif.',
    },
  ];

  const insertStmt = db.prepare(`
    INSERT INTO produk (
      kode_produk, nama_produk, kategori, deskripsi, foto_url,
      satuan_porsi, harga_grosir, harga_eceran_normal,
      kuota_target, kuota_terisi, batas_po, po_dibuka, status_aktif, catatan_supplier
    ) VALUES (
      @kode_produk, @nama_produk, @kategori, @deskripsi, @foto_url,
      @satuan_porsi, @harga_grosir, @harga_eceran_normal,
      @kuota_target, @kuota_terisi, @batas_po, @po_dibuka, @status_aktif, @catatan_supplier
    )
  `);

  db.exec('BEGIN');
  try {
    for (const item of seeds) {
      insertStmt.run(item);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
