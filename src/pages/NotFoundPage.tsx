import { Link } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { HeaderPublik } from '../components/HeaderPublik.tsx';

interface NotFoundPageProps {
  backTo?: string;
}

export function NotFoundPage({ backTo = '/' }: NotFoundPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-kertas">
      <HeaderPublik />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-putih border border-garis rounded-[12px] p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-primer-100 text-primer-700 inline-flex items-center justify-center mx-auto">
            <PackageSearch className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-extrabold text-primer-900">
              Paket patungan tidak ditemukan
            </h1>
            <p className="text-sm text-teks-redup leading-relaxed">
              Paket yang Anda cari mungkin sudah diarsipkan atau tautannya tidak tersedia.
            </p>
          </div>
          <div className="pt-1">
            <Link
              to={backTo}
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors"
            >
              Kembali ke katalog
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
