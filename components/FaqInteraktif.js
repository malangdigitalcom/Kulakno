'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'Bisa beli cuma 1 porsi saja?',
    a: 'Bisa. Anda bisa pesan mulai dari 1 porsi sesuai kebutuhan usaha, selama sisa kuota masih ada.',
  },
  {
    q: 'Bagaimana kalau kuota belum penuh sampai batas waktu?',
    a: 'Kalau waktu habis dan kuota belum penuh, tim Kulakno akan hubungi Anda lewat WhatsApp untuk ikut kloter berikutnya atau uang kembali penuh.',
  },
  {
    q: 'Harus bikin akun atau login dulu?',
    a: 'Tidak perlu. Anda bisa langsung cek harga, hitung totalnya, dan pesan lewat WhatsApp.',
  },
  {
    q: 'Area mana saja yang bisa ikut beli bareng?',
    a: 'Sementara ini khusus untuk kafe, warkop, warung makan, restoran, dan katering di wilayah Malang Raya.',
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
