import { Link } from 'react-router-dom';
import { RefreshCw, WifiOff } from 'lucide-react';

export function OfflinePage() {
  return (
    <div className="min-h-screen bg-kertas flex items-center justify-center p-4">
      <main className="w-full max-w-md bg-putih border border-garis rounded-[12px] p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-primer-100 text-primer-700 inline-flex items-center justify-center mx-auto">
          <WifiOff className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-extrabold text-primer-900">Tidak ada koneksi</h1>
          <p className="text-sm text-teks-redup leading-relaxed">
            Harga patungan dan sisa kuota Kulakno membutuhkan koneksi internet agar selalu akurat.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex-1 min-h-[44px] px-4 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Muat ulang</span>
          </button>
          <Link
            to="/"
            className="flex-1 min-h-[44px] px-4 rounded-[10px] border border-primer-700 text-primer-700 hover:bg-primer-100 text-sm font-bold inline-flex items-center justify-center transition-colors"
          >
            Ke Beranda
          </Link>
        </div>
      </main>
    </div>
  );
}
