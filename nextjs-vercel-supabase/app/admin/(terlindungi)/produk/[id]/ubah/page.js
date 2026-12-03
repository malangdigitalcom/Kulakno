import Link from 'next/link';
import { notFound } from 'next/navigation';
import { wajibAdmin } from '../../../../../../lib/auth';
import { FormProduk } from '../../../../../../components/FormProduk';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ubah Produk — Admin Kulakno',
};

export default async function UbahProdukPage({ params }) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    notFound();
  }

  const { supabase } = await wajibAdmin();
  const { data: produk, error } = await supabase
    .from('produk')
    .select(
      'id, kode_produk, nama_produk, kategori, deskripsi, foto_url, satuan_porsi, harga_grosir, harga_eceran_normal, kuota_target, kuota_terisi, batas_po, po_dibuka, status_aktif, catatan_supplier'
    )
    .eq('id', numId)
    .maybeSingle();

  if (error) {
    return (
      <div className="bg-putih border border-garis rounded-[12px] p-6 space-y-3">
        <p className="text-sm font-bold text-bahaya-700">Gagal memuat data produk.</p>
        <Link
          href="/admin"
          className="inline-flex items-center min-h-[44px] px-4 rounded-[10px] border border-primer-700 text-primer-700 text-sm font-bold"
        >
          Kembali ke daftar
        </Link>
      </div>
    );
  }

  if (!produk) {
    notFound();
  }

  const initialData = {
    kode_produk: produk.kode_produk || '',
    nama_produk: produk.nama_produk || '',
    kategori: produk.kategori || 'Umum',
    satuan_porsi: produk.satuan_porsi || '',
    harga_grosir: String(produk.harga_grosir ?? ''),
    harga_eceran_normal:
      produk.harga_eceran_normal !== null && produk.harga_eceran_normal !== undefined
        ? String(produk.harga_eceran_normal)
        : '',
    kuota_target: String(produk.kuota_target ?? '1'),
    kuota_terisi: String(produk.kuota_terisi ?? '0'),
    batas_po: produk.batas_po || '',
    deskripsi: produk.deskripsi || '',
    foto_url: produk.foto_url || '',
    po_dibuka: Boolean(produk.po_dibuka),
    status_aktif: Boolean(produk.status_aktif),
    catatan_supplier: produk.catatan_supplier || '',
  };

  return <FormProduk initialData={initialData} isEdit productId={produk.id} />;
}
