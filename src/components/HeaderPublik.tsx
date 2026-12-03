import { Link, useLocation } from 'react-router-dom';
import { PWAInstallButton } from './PWAInstallButton.tsx';

export function HeaderPublik() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-30 bg-putih/95 backdrop-blur-sm border-b border-garis">
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          className="text-xl font-extrabold tracking-tight text-primer-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primer-700 rounded"
        >
          Kulakno
        </Link>

        {/* Zone 2: Clean single-line public navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-teks-redup"
        >
          <a
            href="/#katalog-patungan"
            className="whitespace-nowrap shrink-0 hover:text-primer-700 hover:underline underline-offset-4 transition-colors"
          >
            Katalog Paket
          </a>
          <a
            href="/#cara-pesan"
            className="whitespace-nowrap shrink-0 hover:text-primer-700 hover:underline underline-offset-4 transition-colors"
          >
            Cara Pesan
          </a>
          <a
            href="/#perbandingan"
            className="whitespace-nowrap shrink-0 hover:text-primer-700 hover:underline underline-offset-4 transition-colors"
          >
            Simulasi Hemat
          </a>
          <a
            href="/#faq"
            className="whitespace-nowrap shrink-0 hover:text-primer-700 hover:underline underline-offset-4 transition-colors"
          >
            Pertanyaan
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          {isHome ? (
            <a
              href="#katalog-patungan"
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              Ambil Kuota
            </a>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              Lihat Katalog
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
