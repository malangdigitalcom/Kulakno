import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { wajibAdmin } from '../../../lib/auth';
import { logoutAction } from './actions';

export default async function AdminTerlindungiLayout({ children }) {
  const { user, wajibGanti } = await wajibAdmin({
    izinkanPasswordSementara: true,
  });

  return (
    <div className="min-h-screen flex flex-col bg-kertas">
      <header className="sticky top-0 z-30 bg-putih border-b border-garis">
        <div className="max-w-[1120px] mx-auto px-4 md:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 md:gap-6">
            <Link
              href={wajibGanti ? '/admin/password' : '/admin'}
              className="text-xl font-extrabold tracking-tight text-primer-700"
            >
              Kulakno
            </Link>

            <nav aria-label="Navigasi admin" className="flex items-center gap-1.5">
              {!wajibGanti && (
                <Link
                  href="/admin"
                  className="min-h-[44px] px-3 rounded-[10px] inline-flex items-center text-sm font-bold text-teks hover:bg-primer-100 hover:text-primer-700"
                >
                  Produk
                </Link>
              )}
              <Link
                href="/admin/password"
                className="min-h-[44px] px-3 rounded-[10px] inline-flex items-center text-sm font-bold text-teks hover:bg-primer-100 hover:text-primer-700"
              >
                Password
              </Link>
              <Link
                href="/"
                className="min-h-[44px] px-3 rounded-[10px] inline-flex items-center text-sm font-medium text-teks-redup hover:bg-kertas hover:text-primer-700"
              >
                Lihat Katalog
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-medium text-teks-redup">
              {user.email}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="min-h-[44px] px-3.5 rounded-[10px] border border-primer-700 bg-putih hover:bg-primer-100 text-primer-700 text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 md:px-6 py-6 space-y-6">
        {children}
      </main>
    </div>
  );
}
