'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'Apakah ada batas minimal pembelian untuk ikut patungan?',
    a: 'Tidak ada batas minimal besar. Anda dapat memesan mulai dari 1 porsi saja sesuai kebutuhan stok mingguan kedai atau dapur, selama sisa kuota masih tersedia.',
  },
  {
    q: 'Bagaimana jika kuota belum penuh sampai tanggal batas PO?',
    a: 'Ketika tanggal batas PO berakhir, status paket otomatis ditutup. Tim Kulakno akan menghubungi peserta via WhatsApp untuk konfirmasi jadwal batch lanjutan atau pengembalian dana penuh.',
  },
  {
    q: 'Apakah saya harus membuat akun atau login terlebih dahulu?',
    a: 'Tidak perlu. Anda bisa langsung cek harga, hitung estimasi hemat, dan kirim pesanan terformat ke WhatsApp hanya dalam satu ketukan.',
  },
  {
    q: 'Usaha kuliner di area mana saja yang bisa ikut?',
    a: 'Layanan patungan bahan baku Kulakno difokuskan untuk pemilik kafe, warkop, restoran, warung makan, dan katering di wilayah Malang Raya.',
  },
];

export function FaqInteraktif() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="bg-putih border border-garis rounded-[12px] divide-y divide-jejak">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openFaq === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenFaq(isOpen ? null : idx)}
              className="w-full min-h-[52px] px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-kertas/60 transition-colors cursor-pointer"
            >
              <span className="text-base font-bold text-teks">{item.q}</span>
              <ChevronDown
                className={`w-5 h-5 text-primer-700 shrink-0 transition-transform duration-150 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-4 text-sm text-teks-redup leading-relaxed max-w-3xl">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
