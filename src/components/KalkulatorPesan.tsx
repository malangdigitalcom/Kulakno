import { useState } from 'react';
import { MessageCircle, Minus, Plus } from 'lucide-react';
import {
  buatTautanWa,
  formatRupiah,
  hariIni,
  hitungHemat,
  hitungTotal,
  sisaKuota,
  statusPo,
} from '../shared/hitung.ts';
import type { ProdukPublik } from '../shared/types.ts';

interface KalkulatorPesanProps {
  produk: ProdukPublik;
  whatsappNumber: string | null;
  whatsappConfigured: boolean;
}

export function KalkulatorPesan({
  produk,
  whatsappNumber,
  whatsappConfigured,
}: KalkulatorPesanProps) {
  const sisa = sisaKuota(produk);
  const status = statusPo(produk, hariIni());
  const dapatDipesan = status === 'dibuka' && sisa > 0;

  const [jumlah, setJumlah] = useState<number>(1);
  const clampedJumlah = dapatDipesan ? Math.max(1, Math.min(jumlah, sisa)) : 1;

  const totalPatungan = hitungTotal(produk, clampedJumlah);
  const estimasiHemat = hitungHemat(produk, clampedJumlah);
  const mentokMaksimal = dapatDipesan && clampedJumlah >= sisa;

  const waHref =
    dapatDipesan && whatsappConfigured && whatsappNumber
      ? buatTautanWa(produk, clampedJumlah, whatsappNumber)
      : undefined;

  const handleDecrement = () => {
    if (!dapatDipesan) return;
    setJumlah((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    if (!dapatDipesan) return;
    setJumlah((prev) => Math.min(sisa, prev + 1));
  };

  return (
    <div className="space-y-4">
      <div className="bg-putih border border-garis rounded-[12px] p-4 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-bold text-teks">Jumlah Porsi</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={!dapatDipesan || clampedJumlah <= 1}
              aria-label="Kurangi jumlah porsi"
              className="w-12 h-12 rounded-[10px] border border-garis bg-putih text-teks inline-flex items-center justify-center hover:bg-kertas disabled:bg-jejak disabled:text-teks-redup disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Minus className="w-5 h-5" />
            </button>

            <span
              aria-live="polite"
              className="w-12 h-12 rounded-[10px] border border-garis bg-kertas inline-flex items-center justify-center text-base font-extrabold text-teks tabular-nums"
            >
              {dapatDipesan ? clampedJumlah : 0}
            </span>

            <button
              type="button"
              onClick={handleIncrement}
              disabled={!dapatDipesan || clampedJumlah >= sisa}
              aria-label="Tambah jumlah porsi"
              className="w-12 h-12 rounded-[10px] border border-garis bg-putih text-teks inline-flex items-center justify-center hover:bg-kertas disabled:bg-jejak disabled:text-teks-redup disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {mentokMaksimal && (
          <p className="text-xs font-medium text-perunggu-800 text-right">
            Maksimal sisa kuota ({sisa} porsi)
          </p>
        )}

        <div className="pt-3 border-t border-jejak space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-teks-redup">Total patungan</span>
            <span className="text-xl font-extrabold text-teks tabular-nums">
              {formatRupiah(dapatDipesan ? totalPatungan : 0)}
            </span>
          </div>

          {dapatDipesan && estimasiHemat !== null && estimasiHemat > 0 && (
            <div className="flex items-center justify-between gap-2 rounded-[10px] bg-perunggu-100 px-3 py-2 text-perunggu-800">
              <span className="text-sm font-medium">Estimasi hemat</span>
              <span className="text-sm font-extrabold tabular-nums">
                {formatRupiah(estimasiHemat)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Desktop CTA */}
      <div className="hidden md:block space-y-2">
        {!dapatDipesan ? (
          <button
            type="button"
            disabled
            className="w-full min-h-[48px] px-5 rounded-[10px] bg-jejak text-teks-redup font-bold text-base cursor-not-allowed"
          >
            Kuota Penuh / PO Ditutup
          </button>
        ) : !whatsappConfigured ? (
          <div className="space-y-2">
            <button
              type="button"
              disabled
              className="w-full min-h-[48px] px-5 rounded-[10px] bg-jejak text-teks-redup font-bold text-base cursor-not-allowed"
            >
              Pesan via WhatsApp
            </button>
            <p className="text-sm text-teks-redup">
              Kontak WhatsApp Admin belum dikonfirmasi. Silakan hubungi pengelola katalog untuk mengaktifkan pemesanan.
            </p>
          </div>
        ) : (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih font-bold text-base inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <span>Pesan via WhatsApp</span>
          </a>
        )}
      </div>

      {/* Sticky Bottom Mobile CTA Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-putih/95 backdrop-blur-sm border-t border-garis px-4 py-3">
        <div className="max-w-[1120px] mx-auto">
          {!dapatDipesan ? (
            <button
              type="button"
              disabled
              className="w-full min-h-[48px] px-4 rounded-[10px] bg-jejak text-teks-redup font-bold text-sm cursor-not-allowed"
            >
              Kuota Penuh / PO Ditutup
            </button>
          ) : !whatsappConfigured ? (
            <div className="text-center space-y-1">
              <button
                type="button"
                disabled
                className="w-full min-h-[44px] px-4 rounded-[10px] bg-jejak text-teks-redup font-bold text-sm cursor-not-allowed"
              >
                Kontak WhatsApp Admin belum dikonfirmasi
              </button>
            </div>
          ) : (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-4 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih font-bold text-base inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>Pesan via WhatsApp · {formatRupiah(totalPatungan)}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
