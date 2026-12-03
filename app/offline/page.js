'use client';

import { WifiOff } from 'lucide-react';
import { HeaderPublik } from '../../components/HeaderPublik';

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col bg-kertas">
      <HeaderPublik />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-putih border border-garis rounded-[12px] p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-primer-100 text-primer-700 inline-flex items-center justify-center mx-auto">
            <WifiOff className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-primer-900">
              Tidak ada koneksi
            </h1>
            <p className="text-sm text-teks-redup leading-relaxed">
              Periksa sambungan internet Anda, lalu muat ulang untuk melihat harga patungan dan sisa kuota terbaru.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors cursor-pointer"
          >
            Muat ulang
          </button>
        </div>
      </main>
    </div>
  );
}
