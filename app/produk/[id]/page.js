import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import { HeaderPublik } from '../../../components/HeaderPublik';
import { FotoProduk } from '../../../components/FotoProduk';
import { StatusPoBadge } from '../../../components/StatusPoBadge';
import { BarKuota } from '../../../components/BarKuota';
import { KalkulatorPesan } from '../../../components/KalkulatorPesan';
import { KOLOM_PUBLIK, isSupabaseTerkonfigurasi, klienPublik } from '../../../lib/supabase/publik';
import { DATA_CONTOH } from '../../../lib/data-contoh';
import { getNomorWaAdmin, isWaAdminTerkonfirmasi } from '../../../lib/toko';
import {
  formatRupiah,
  formatTanggalSingkat,
  hariIni,
  statusPo,
} from '../../../lib/hitung';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return { title: 'Produk Tidak Ditemukan — Kulakno' };
  }

  if (!isSupabaseTerkonfigurasi()) {
    const contoh = DATA_CONTOH.find((item) => item.id === numId && item.status_aktif);
    if (!contoh) {
      return { title: 'Produk Tidak Ditemukan — Kulakno' };
    }
    return {
      title: `${contoh.nama_produk} — Kulakno`,
      description: `Beli bareng ${contoh.nama_produk} (${contoh.satuan_porsi}) harga grosir di Kulakno Malang Raya.`,
    };
  }

  try {
    const supabase = klienPublik();
    const { data } = await supabase
      .from('produk')
      .select('nama_produk, satuan_porsi')
      .eq('id', numId)
      .eq('status_aktif', true)
      .maybeSingle();

    if (!data) {
      return { title: 'Produk Tidak Ditemukan — Kulakno' };
    }

    return {
      title: `${data.nama_produk} — Kulakno`,
      description: `Beli bareng ${data.nama_produk} (${data.satuan_porsi}) harga grosir di Kulakno Malang Raya.`,
    };
  } catch {
    return { title: 'Detail Paket — Kulakno' };
  }
}

export default async function DetailProdukPage({ params, searchParams }) {
  const { id } = await params;
  const sp = (await searchParams) || {};
  const numId = Number(id);

  if (!Number.isInteger(numId) || numId <= 0) {
    notFound();
  }

  let produk = null;
  if (!isSupabaseTerkonfigurasi()) {
    produk = DATA_CONTOH.find((item) => item.id === numId && item.status_aktif) || null;
  } else {
    try {
      const supabase = klienPublik();
      const { data, error } = await supabase
        .from('produk')
        .select(KOLOM_PUBLIK)
        .eq('id', numId)
        .eq('status_aktif', true)
        .maybeSingle();

      if (error) {
        console.warn('Gagal memuat detail produk:', error.message);
        throw new Error('Gagal memuat detail produk');
      }
      produk = data;
    } catch (err) {
      if (!produk && err?.message !== 'Gagal memuat detail produk') {
        throw err;
      }
      throw err;
    }
  }

  if (!produk) {
    notFound();
  }

  const backParams = new URLSearchParams();
  if (typeof sp.q === 'string' && sp.q) backParams.set('q', sp.q);
  if (typeof sp.kategori === 'string' && sp.kategori) backParams.set('kategori', sp.kategori);
  if (typeof sp.status === 'string' && sp.status) backParams.set('status', sp.status);
  if (typeof sp.page === 'string' && sp.page) backParams.set('page', sp.page);
  const backHref = backParams.toString() ? `/?${backParams.toString()}#katalog-patungan` : '/';

  const status = statusPo(produk, hariIni());
  const eceran = produk.harga_eceran_normal;
  const hasEceran =
    eceran !== null &&
    eceran !== undefined &&
    Number(eceran) > Number(produk.harga_grosir);

  const nomorWa = getNomorWaAdmin();
  const waTerkonfirmasi = isWaAdminTerkonfirmasi(nomorWa);

  // Kirim props polos (tanpa catatan_supplier) ke komponen klien
  const produkPolos = {
    id: produk.id,
    kode_produk: produk.kode_produk,
    nama_produk: produk.nama_produk,
    satuan_porsi: produk.satuan_porsi,
    harga_grosir: Number(produk.harga_grosir),
    harga_eceran_normal:
      produk.harga_eceran_normal !== null && produk.harga_eceran_normal !== undefined
        ? Number(produk.harga_eceran_normal)
        : null,
    kuota_target: Number(produk.kuota_target),
    kuota_terisi: Number(produk.kuota_terisi),
    batas_po: produk.batas_po,
    po_dibuka: Boolean(produk.po_dibuka),
  };

  return (
    <div className="min-h-screen flex flex-col bg-kertas pb-24 md:pb-10">
      <HeaderPublik />

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 md:px-6 py-6 space-y-6">
        <div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 rounded-[10px] text-sm font-bold text-primer-700 hover:bg-primer-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke katalog</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-putih border border-garis rounded-[12px] overflow-hidden">
              <FotoProduk
                fotoUrl={produk.foto_url}
                alt={produk.nama_produk}
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </div>

            <section className="bg-putih border border-garis rounded-[12px] p-5 space-y-2.5">
              <h2 className="text-[18px] font-bold text-primer-900">
                Keterangan Paket
              </h2>
              <p className="text-base text-teks leading-relaxed whitespace-pre-line">
                {produk.deskripsi ||
                  'Belum ada deskripsi tambahan untuk paket bahan baku ini.'}
              </p>
            </section>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-putih border border-garis rounded-[12px] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-teks-redup">
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{produk.kode_produk}</span>
                  <span aria-hidden="true">·</span>
                  <span>{produk.kategori}</span>
                </div>
                <StatusPoBadge status={status} />
              </div>

              <div className="space-y-1">
                <h1 className="text-[24px] leading-snug font-extrabold text-primer-900">
                  {produk.nama_produk}
                </h1>
                <p className="text-sm text-teks-redup">
                  Satuan: <span className="font-medium text-teks">{produk.satuan_porsi}</span>
                </p>
              </div>

              <div className="pt-2 border-t border-jejak space-y-1">
                <p className="text-xs font-medium text-teks-redup">
                  Harga patungan per porsi
                </p>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-[26px] font-extrabold text-primer-700 tabular-nums">
                    {formatRupiah(produk.harga_grosir)}
                  </span>
                  {hasEceran && (
                    <span className="text-sm text-teks-redup line-through tabular-nums">
                      Eceran {formatRupiah(eceran)}
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-jejak space-y-3">
                <BarKuota
                  kuotaTarget={produk.kuota_target}
                  kuotaTerisi={produk.kuota_terisi}
                />
                <div className="flex items-center gap-2 text-sm text-teks-redup">
                  <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Batas PO: {formatTanggalSingkat(produk.batas_po)}</span>
                </div>
              </div>
            </div>

            <KalkulatorPesan
              produk={produkPolos}
              nomorWa={waTerkonfirmasi ? nomorWa : null}
              waTerkonfirmasi={waTerkonfirmasi}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
