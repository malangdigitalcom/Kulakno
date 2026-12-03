import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-kertas">
      <header className="sticky top-0 z-30 bg-putih border-b border-garis">
        <div className="max-w-[1120px] mx-auto px-4 md:px-6 min-h-[64px] py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <Link
              to="/admin"
              className="text-xl font-extrabold tracking-tight text-primer-700 whitespace-nowrap shrink-0"
            >
              Kulakno
            </Link>

            <nav aria-label="Menu admin" className="flex items-center gap-4 text-sm font-medium">
              <Link
                to="/admin"
                className={`min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 hover:text-primer-700 transition-colors ${
                  location.pathname === '/admin' || location.pathname.startsWith('/admin/produk')
                    ? 'text-primer-700 font-bold'
                    : 'text-teks-redup'
                }`}
              >
                Produk
              </Link>
              <Link
                to="/admin/password"
                className={`min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 hover:text-primer-700 transition-colors ${
                  location.pathname === '/admin/password'
                    ? 'text-primer-700 font-bold'
                    : 'text-teks-redup'
                }`}
              >
                Password
              </Link>
              <Link
                to="/"
                className="hidden sm:inline-flex min-h-[44px] items-center whitespace-nowrap shrink-0 text-teks-redup hover:text-primer-700 transition-colors"
              >
                Lihat Katalog
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {admin?.email && (
              <span className="hidden md:inline text-xs text-teks-redup max-w-[180px] truncate">
                {admin.email}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] px-3.5 rounded-[10px] border border-garis bg-putih hover:bg-kertas text-sm font-bold text-teks inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 md:px-6 py-6 space-y-6">
        {children}
      </main>
    </div>
  );
}
