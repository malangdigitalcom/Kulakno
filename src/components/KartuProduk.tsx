import { Link, useLocation } from 'react-router-dom';
import {
  formatRupiah,
  formatTanggalPendek,
  hariIni,
  statusPo,
} from '../shared/hitung.ts';
import type { ProdukPublik } from '../shared/types.ts';
import { BarKuota } from './BarKuota.tsx';
import { FotoProduk } from './FotoProduk.tsx';
import { StatusPoBadge } from './StatusPoBadge.tsx';

interface KartuProdukProps {
  produk: ProdukPublik;
}

export function KartuProduk({ produk }: KartuProdukProps) {
  const location = useLocation();
  const status = statusPo(produk, hariIni());
  const hasEceran =
    produk.harga_eceran_normal !== null &&
    produk.harga_eceran_normal > produk.harga_grosir;

  return (
    <Link
      to={`/produk/${produk.id}`}
      state={{ fromSearch: location.search }}
      className="group flex flex-col bg-putih border border-garis rounded-[12px] overflow-hidden transition duration-150 hover:border-primer-700/50 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primer-700"
    >
      <FotoProduk fotoUrl={produk.foto_url} alt={produk.nama_produk} />

      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-teks-redup truncate">
            {produk.kategori}
          </span>
          <StatusPoBadge status={status} />
        </div>

        <div className="space-y-1">
          <h2 className="text-[18px] leading-snug font-bold text-teks line-clamp-2 group-hover:text-primer-700 transition-colors">
            {produk.nama_produk}
          </h2>
          <p className="text-sm text-teks-redup">{produk.satuan_porsi}</p>
        </div>

        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span className="text-[22px] leading-tight font-extrabold text-primer-700 tabular-nums">
            {formatRupiah(produk.harga_grosir)}
          </span>
          {hasEceran && (
            <span className="text-sm text-teks-redup line-through tabular-nums">
              {formatRupiah(produk.harga_eceran_normal!)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-2 space-y-2.5 border-t border-jejak">
          <BarKuota
            kuotaTarget={produk.kuota_target}
            kuotaTerisi={produk.kuota_terisi}
          />
          <p className="text-xs text-teks-redup">
            Tutup {formatTanggalPendek(produk.batas_po)}
          </p>
        </div>
      </div>
    </Link>
  );
}
