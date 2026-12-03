import Link from 'next/link';
import { Plus } from 'lucide-react';
import { wajibAdmin } from '../../../lib/auth';
import { hariIni, selisihHariPo, statusPo } from '../../../lib/hitung';
import { TabelProdukAdmin } from '../../../components/TabelProdukAdmin';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Dashboard Admin — Kulakno',
};

export default async function AdminDashboardPage() {
  const { supabase } = await wajibAdmin();

  const { data, error } = await supabase
    .from('produk')
    .select(
      'id, kode_produk, nama_produk, kategori, deskripsi, foto_url, satuan_porsi, harga_grosir, harga_eceran_normal, kuota_target, kuota_terisi, batas_po, po_dibuka, status_aktif, catatan_supplier, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Gagal mengambil daftar produk admin:', error.message);
    return (
      <div className="bg-putih border border-garis rounded-[12px] p-8 text-center space-y-3">
        <h1 className="text-lg font-bold text-primer-900">Gagal memuat data</h1>
        <p className="text-sm text-teks-redup">
          Periksa koneksi Anda, lalu coba lagi.
        </p>
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold"
          >
            Muat ulang
          </Link>
        </div>
      </div>
    );
  }

  const items = Array.isArray(data) ? data : [];
  const today = hariIni();

  let poDibuka = 0;
  let poPenuh = 0;
  let segeraTutup = 0;

  for (const item of items) {
    const st = statusPo(item, today);
    if (st === 'dibuka') poDibuka += 1;
    if (st === 'penuh') poPenuh += 1;
    const diff = selisihHariPo(item.batas_po, today);
    if (st === 'dibuka' && diff !== null && diff >= 0 && diff < 3) {
      segeraTutup += 1;
    }
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-[24px] font-extrabold text-primer-900">
            Kelola Paket Patungan
          </h1>
          <p className="text-sm text-teks-redup">
            Perbarui kuota pembayaran masuk, buka/tutup PO, dan kelola catatan supplier privat.
          </p>
        </div>

        <Link
          href="/admin/produk/baru"
          className="min-h-[44px] px-4 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Produk</span>
        </Link>
      </div>

      <section
        aria-label="Ringkasan dashboard"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div className="bg-putih border border-garis rounded-[12px] p-4 space-y-1">
          <p className="text-xs font-medium text-teks-redup">Total Produk</p>
          <p className="text-2xl font-extrabold text-primer-900 tabular-nums">
            {items.length}
          </p>
        </div>
        <div className="bg-putih border border-garis rounded-[12px] p-4 space-y-1">
          <p className="text-xs font-medium text-teks-redup">PO Dibuka</p>
          <p className="text-2xl font-extrabold text-sukses-700 tabular-nums">
            {poDibuka}
          </p>
        </div>
        <div className="bg-putih border border-garis rounded-[12px] p-4 space-y-1">
          <p className="text-xs font-medium text-teks-redup">PO Penuh</p>
          <p className="text-2xl font-extrabold text-waspada-700 tabular-nums">
            {poPenuh}
          </p>
        </div>
        <div
          className={`border rounded-[12px] p-4 space-y-1 ${
            segeraTutup > 0
              ? 'bg-perunggu-100 border-perunggu-600/40'
              : 'bg-putih border-garis'
          }`}
        >
          <p className="text-xs font-medium text-perunggu-800">
            Batas PO &lt; 3 Hari
          </p>
          <p className="text-2xl font-extrabold text-perunggu-800 tabular-nums">
            {segeraTutup}
          </p>
        </div>
      </section>

      {items.length === 0 ? (
        <div className="bg-putih border border-garis rounded-[12px] p-8 text-center space-y-3">
          <h2 className="text-lg font-bold text-primer-900">Belum ada produk terdaftar</h2>
          <p className="text-sm text-teks-redup">
            Tambahkan paket patungan pertama untuk mulai ditampilkan di katalog publik.
          </p>
          <div>
            <Link
              href="/admin/produk/baru"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold"
            >
              Tambah Produk
            </Link>
          </div>
        </div>
      ) : (
        <TabelProdukAdmin initialItems={items} />
      )}
    </>
  );
}
