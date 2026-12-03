import Link from 'next/link';
import {
  formatRupiah,
  formatTanggalPendek,
  hariIni,
  statusPo,
} from '../lib/hitung';
import { BarKuota } from './BarKuota';
import { FotoProduk } from './FotoProduk';
import { StatusPoBadge } from './StatusPoBadge';

export function KartuProduk({ produk, queryBack = '' }) {
  const status = statusPo(produk, hariIni());
  const eceran = produk.harga_eceran_normal;
  const hasEceran =
    eceran !== null &&
    eceran !== undefined &&
    Number(eceran) > Number(produk.harga_grosir);

  const href = queryBack
    ? `/produk/${produk.id}?${queryBack}`
    : `/produk/${produk.id}`;

  return (
    <Link
      href={href}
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
          <h3 className="text-[18px] leading-snug font-bold text-teks line-clamp-2 group-hover:text-primer-700 transition-colors">
            {produk.nama_produk}
          </h3>
          <p className="text-sm text-teks-redup">{produk.satuan_porsi}</p>
        </div>

        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span className="text-[22px] leading-tight font-extrabold text-primer-700 tabular-nums">
            {formatRupiah(produk.harga_grosir)}
          </span>
          {hasEceran && (
            <span className="text-sm text-teks-redup line-through tabular-nums">
              {formatRupiah(eceran)}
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
