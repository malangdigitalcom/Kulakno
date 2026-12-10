"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GRUP_MENU, MENU } from "@/lib/admin-menu";
import { keluar } from "../login/actions";
import Ikon from "@/components/Ikon";

function cekAktif(pathname, href) {
  if (href === "/admin") {
    return pathname === "/admin" || pathname.startsWith("/admin/produk");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DaftarMenu({ pathname, onPilih }) {
  return (
    <div className="space-y-4">
      {GRUP_MENU.map((grup) => (
        <div key={grup.judul}>
          <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            {grup.judul}
          </p>
          <ul className="space-y-0.5">
            {grup.items.map((m) => {
              const aktif = cekAktif(pathname, m.href);
              return (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    onClick={onPilih}
                    aria-current={aktif ? "page" : undefined}
                    className={`flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                      aktif
                        ? "bg-emerald-50 font-semibold text-emerald-700"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <Ikon nama={m.ikon} className="h-4 w-4 shrink-0" />
                    <span className="truncate">{m.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function AdminShell({ email, children }) {
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    setBuka(false);
  }, [pathname]);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e) => e.key === "Escape" && setBuka(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [buka]);

  const itemAktif = MENU.find((m) => cekAktif(pathname, m.href)) ?? MENU[0];
  const cepatItems = MENU.filter((m) => m.cepat);

  return (
    <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start lg:gap-6">
      {/* Sidebar desktop */}
      <aside aria-label="Menu admin" className="hidden lg:sticky lg:top-20 lg:block">
        <nav className="rounded-xl border border-gray-200 bg-white p-3">
          <DaftarMenu pathname={pathname} />
          <div className="mt-4 border-t border-gray-200 pt-3">
            <p className="mb-2 truncate px-2.5 text-xs text-gray-500" title={email}>
              {email}
            </p>
            <form action={keluar}>
              <button
                type="submit"
                className="flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-gray-50"
              >
                <Ikon nama="keluar" className="h-4 w-4 shrink-0" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        </nav>
      </aside>

      {/* Navigasi mobile & tablet */}
      <div className="mb-5 space-y-2.5 lg:hidden">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-2.5">
          <button
            type="button"
            onClick={() => setBuka((v) => !v)}
            aria-expanded={buka}
            aria-controls="menu-admin-mobile"
            className="inline-flex min-h-10 min-w-0 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-white"
          >
            <Ikon nama={buka ? "silang" : "menu"} className="h-4 w-4 shrink-0" />
            <span>Menu</span>
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-1.5 px-1">
            <Ikon nama={itemAktif.ikon} className="h-4 w-4 shrink-0 text-emerald-700" />
            <span className="truncate text-sm font-semibold text-gray-900">{itemAktif.labelPendek}</span>
          </div>

          {pathname !== "/admin/produk/baru" && (
            <Link
              href="/admin/produk/baru"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              <Ikon nama="tambah" className="h-4 w-4" />
              <span>Produk</span>
            </Link>
          )}
        </div>

        {/* Pintasan cepat horizontal untuk menu utama di mobile */}
        <nav aria-label="Pintasan menu admin" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {cepatItems.map((m) => {
            const aktif = cekAktif(pathname, m.href);
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={aktif ? "page" : undefined}
                className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  aktif
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Ikon nama={m.ikon} className="h-3.5 w-3.5 shrink-0" />
                <span>{m.labelPendek}</span>
              </Link>
            );
          })}
        </nav>

        {/* Drawer menu lengkap mobile */}
        {buka && (
          <nav
            id="menu-admin-mobile"
            aria-label="Semua menu admin"
            className="rounded-xl border border-gray-200 bg-white p-3.5"
          >
            <DaftarMenu pathname={pathname} onPilih={() => setBuka(false)} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-3">
              <span className="min-w-0 truncate text-xs text-gray-500">{email}</span>
              <form action={keluar}>
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-gray-50"
                >
                  <Ikon nama="keluar" className="h-4 w-4" />
                  <span>Keluar</span>
                </button>
              </form>
            </div>
          </nav>
        )}
      </div>

      {/* Konten halaman admin */}
      <div className="min-w-0 space-y-6">{children}</div>
    </div>
  );
}
