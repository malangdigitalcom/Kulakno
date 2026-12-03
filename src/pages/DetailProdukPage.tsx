import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import { BarKuota } from '../components/BarKuota.tsx';
import { FotoProduk } from '../components/FotoProduk.tsx';
import { HeaderPublik } from '../components/HeaderPublik.tsx';
import { KalkulatorPesan } from '../components/KalkulatorPesan.tsx';
import { StatusPoBadge } from '../components/StatusPoBadge.tsx';
import {
  formatRupiah,
  formatTanggalSingkat,
  hariIni,
  statusPo,
} from '../shared/hitung.ts';
import type { AppConfigPublik, ProdukPublik } from '../shared/types.ts';
import { NotFoundPage } from './NotFoundPage.tsx';

export function DetailProdukPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const state = location.state as { fromSearch?: string } | null;
  const backUrl = state?.fromSearch ? `/${state.fromSearch}` : '/';

  const [produk, setProduk] = useState<ProdukPublik | null>(null);
  const [config, setConfig] = useState<AppConfigPublik | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const [prodRes, cfgRes] = await Promise.all([
        fetch(`/api/produk/${encodeURIComponent(id ?? '')}`),
        fetch('/api/config'),
      ]);

      if (prodRes.status === 404) {
        setNotFound(true);
        return;
      }
      if (!prodRes.ok) {
        throw new Error('Gagal memuat');
      }

      const prodJson = (await prodRes.json()) as { item: ProdukPublik };
      const cfgJson = cfgRes.ok
        ? ((await cfgRes.json()) as AppConfigPublik)
        : {
            namaAplikasi: 'Kulakno',
            wilayah: 'Malang Raya',
            whatsappNumber: null,
            whatsappConfigured: false,
          };

      setProduk(prodJson.item);
      setConfig(cfgJson);
    } catch {
      setError('Periksa koneksi Anda, lalu coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  if (!loading && notFound) {
    return <NotFoundPage backTo={backUrl} />;
  }

  const status = produk ? statusPo(produk, hariIni()) : 'dibuka';
  const hasEceran =
    produk &&
    produk.harga_eceran_normal !== null &&
    produk.harga_eceran_normal > produk.harga_grosir;

  return (
    <div className="min-h-screen flex flex-col bg-kertas pb-24 md:pb-10">
      <HeaderPublik />

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 md:px-6 py-6 space-y-6">
        <div>
          <Link
            to={backUrl}
            className="inline-flex items-center gap-2 min-h-[44px] px-3 -ml-3 rounded-[10px] text-sm font-bold text-primer-700 hover:bg-primer-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke katalog</span>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-[4/3] w-full bg-jejak rounded-[12px]" />
              <div className="bg-putih border border-garis rounded-[12px] p-5 space-y-3">
                <div className="h-5 w-40 bg-jejak rounded" />
                <div className="h-4 w-full bg-jejak rounded" />
                <div className="h-4 w-5/6 bg-jejak rounded" />
              </div>
            </div>
            <div className="lg:col-span-5 bg-putih border border-garis rounded-[12px] p-5 space-y-4 h-fit">
              <div className="h-6 w-3/4 bg-jejak rounded" />
              <div className="h-8 w-1/2 bg-jejak rounded" />
              <div className="h-4 w-full bg-jejak rounded" />
              <div className="h-12 w-full bg-jejak rounded" />
            </div>
          </div>
        ) : error ? (
          <div className="bg-putih border border-garis rounded-[12px] p-8 text-center space-y-3">
            <h1 className="text-lg font-bold text-primer-900">Gagal memuat data</h1>
            <p className="text-sm text-teks-redup">{error}</p>
            <div>
              <button
                type="button"
                onClick={fetchDetail}
                className="min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors cursor-pointer"
              >
                Muat ulang
              </button>
            </div>
          </div>
        ) : produk ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-putih border border-garis rounded-[12px] overflow-hidden">
                <FotoProduk fotoUrl={produk.foto_url} alt={produk.nama_produk} />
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
                        Eceran {formatRupiah(produk.harga_eceran_normal!)}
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
                produk={produk}
                whatsappNumber={config?.whatsappNumber ?? null}
                whatsappConfigured={config?.whatsappConfigured ?? false}
              />
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
