import { wajibAdmin } from '../../../../../lib/auth';
import { FormProduk } from '../../../../../components/FormProduk';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Tambah Produk — Admin Kulakno',
};

function computeNextCode(rows) {
  let maxNum = 0;
  for (const r of rows || []) {
    const match = /^GB-(\d+)$/i.exec(String(r.kode_produk || ''));
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  return `GB-${String(maxNum + 1).padStart(3, '0')}`;
}

export default async function TambahProdukPage() {
  const { supabase } = await wajibAdmin();
  const { data } = await supabase.from('produk').select('kode_produk');
  const nextCode = computeNextCode(data);

  const initialData = {
    kode_produk: nextCode,
    nama_produk: '',
    kategori: 'Kemasan',
    satuan_porsi: '',
    harga_grosir: '',
    harga_eceran_normal: '',
    kuota_target: '20',
    kuota_terisi: '0',
    batas_po: '',
    deskripsi: '',
    foto_url: '',
    po_dibuka: true,
    status_aktif: true,
    catatan_supplier: '',
  };

  return <FormProduk initialData={initialData} isEdit={false} />;
}
