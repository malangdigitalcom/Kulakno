"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppState";
import ThemeToggle from "@/components/ThemeToggle";
import CSButton from "@/components/CSButton";
import Ikon from "@/components/Ikon";

export default function Header({ nama, wa, umkm }) {
  const { jumlahItem, fav } = useApp();
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);
  const tutup = () => setBuka(false);

  useEffect(() => {
    setBuka(false);
  }, [pathname]);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e) => e.key === "Escape" && setBuka(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [buka]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => e.matches && setBuka(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.body.style.overflow = buka ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [buka]);

  if (pathname.startsWith("/admin") || pathname.startsWith("/supplier")) {
    const isSupplier = pathname.startsWith("/supplier");
    return (
      <header className="header-kaca sticky top-0 z-30 border-b border-gray-200">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href={isSupplier ? "/supplier" : "/admin"}
            className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-gray-900"
          >
            <span>{nama}</span>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-sans text-xs font-medium text-emerald-700">
              {isSupplier ? "Supplier" : "Admin"}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
            >
              <Ikon nama="toko" className="h-4 w-4" />
              <span className="hidden sm:inline">Lihat Toko</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
    );
  }

  const labelUmkm = umkm ? <><Ikon nama="user" className="mr-1 inline h-4 w-4" />{umkm}</> : "Masuk UMKM";
  const menuPublik = [
    { href: "/katalog", label: "Katalog" },
    { href: "/favorit", label: `Favorit${fav.length > 0 ? ` (${fav.length})` : ""}` },
    { href: "/tentang", label: "Tentang" },
    { href: "/supplier/login", label: "Supplier" },
    { href: "/umkm", label: labelUmkm },
  ];
  const menuUmkm = [
    { href: "/umkm", label: "Dashboard UMKM", ikon: "struk" },
    { href: "/umkm/hpp", label: "Simulasi HPP", ikon: "kalkulator" },
    { href: "/katalog", label: "Katalog", ikon: "paket" },
    { href: "/keranjang", label: `Keranjang${jumlahItem > 0 ? ` (${jumlahItem})` : ""}`, ikon: "keranjang" },
    { href: "/favorit", label: `Favorit${fav.length > 0 ? ` (${fav.length})` : ""}`, ikon: "hati" },
    { href: "/", label: "Beranda Toko", ikon: "toko" },
    { href: "/tentang", label: "Tentang", ikon: "tim" },
  ];
  const aktif = (href) => {
    if (href === "/") return pathname === "/";
    if (href === "/umkm") {
      return pathname === "/umkm" || (pathname.startsWith("/umkm/") && !pathname.startsWith("/umkm/hpp"));
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const tombolHamburger = (
    <button
      type="button"
      onClick={() => setBuka((b) => !b)}
      aria-label={buka ? "Tutup menu" : "Buka menu"}
      aria-expanded={buka}
      aria-controls="menu-mobile"
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900"
    >
      <span className="relative block h-4 w-5" aria-hidden="true">
        <span className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all duration-300 motion-reduce:transition-none ${buka ? "top-1.75 rotate-45" : "top-0"}`} />
        <span className={`absolute left-0 top-1.75 h-0.5 w-5 rounded bg-current transition-opacity duration-200 motion-reduce:transition-none ${buka ? "opacity-0" : "opacity-100"}`} />
        <span className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all duration-300 motion-reduce:transition-none ${buka ? "top-1.75 -rotate-45" : "top-3.5"}`} />
      </span>
    </button>
  );

  return (
    <>
      <div
        onClick={tutup}
        aria-hidden="true"
        className={`fixed inset-0 z-20 bg-black/30 transition-opacity duration-300 motion-reduce:transition-none lg:hidden ${buka ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <header className="header-kaca sticky top-0 z-30 border-b border-gray-200 print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-x-4 px-4 sm:px-6">
          <Link href={umkm ? "/umkm" : "/"} onClick={tutup} className="font-display text-lg font-bold tracking-tight text-gray-900">
            {nama}
          </Link>

          {umkm ? (
            <>
              {/* Bar desktop ringkas saat UMKM login (sesuai tampilan bersih) */}
              <div className="ml-auto hidden items-center gap-2.5 lg:flex">
                <CSButton nomor={wa} topik="bantuan" label="Bantuan CS" className="px-3! py-1.5!" />
                <Link href="/keranjang" className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700">
                  <Ikon nama="keranjang" className="mr-2 h-4 w-4" />Keranjang
                  {jumlahItem > 0 && <span className="ml-1.5 rounded-full bg-white px-1.5 font-mono text-xs text-emerald-800">{jumlahItem}</span>}
                </Link>
                <ThemeToggle />
              </div>

              {/* Bar mobile saat UMKM login */}
              <div className="ml-auto flex items-center gap-2 lg:hidden">
                <Link
                  href="/keranjang"
                  onClick={tutup}
                  aria-label={`Keranjang${jumlahItem > 0 ? `, ${jumlahItem} item` : ""}`}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-700"
                >
                  <Ikon nama="keranjang" className="h-5 w-5" />
                  {jumlahItem > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 rounded-full bg-white px-1.5 font-mono text-[11px] leading-5 text-emerald-800 ring-1 ring-emerald-600">{jumlahItem}</span>
                  )}
                </Link>
                {tombolHamburger}
              </div>
            </>
          ) : (
            <>
              {/* Navigasi desktop untuk pengunjung umum */}
              <nav aria-label="Menu utama" className="ml-auto hidden items-center gap-x-6 text-sm font-medium lg:flex">
                {menuPublik.map((m) => (
                  <Link
                    key={m.href}
                    href={m.href}
                    aria-current={aktif(m.href) ? "page" : undefined}
                    className={`whitespace-nowrap border-b-2 py-1 transition-colors ${
                      aktif(m.href)
                        ? "border-emerald-600 text-emerald-700"
                        : "border-transparent text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {m.label}
                  </Link>
                ))}
                <CSButton nomor={wa} topik="bantuan" label="Bantuan CS" className="px-2! py-1!" />
                <Link href="/keranjang" className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition-colors hover:bg-emerald-700">
                  <Ikon nama="keranjang" className="mr-2 h-4 w-4" />Keranjang
                  {jumlahItem > 0 && <span className="ml-1.5 rounded-full bg-white px-1.5 font-mono text-xs text-emerald-800">{jumlahItem}</span>}
                </Link>
                <ThemeToggle />
              </nav>

              {/* Bar mobile untuk pengunjung umum */}
              <div className="ml-auto flex items-center gap-2 lg:hidden">
                <Link
                  href="/keranjang"
                  onClick={tutup}
                  aria-label={`Keranjang${jumlahItem > 0 ? `, ${jumlahItem} item` : ""}`}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-700"
                >
                  <Ikon nama="keranjang" className="h-5 w-5" />
                  {jumlahItem > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 rounded-full bg-white px-1.5 font-mono text-[11px] leading-5 text-emerald-800 ring-1 ring-emerald-600">{jumlahItem}</span>
                  )}
                </Link>
                {tombolHamburger}
              </div>
            </>
          )}
        </div>

        {/* Drawer hamburger menu (khusus mobile) */}
        <div
          id="menu-mobile"
          aria-hidden={!buka}
          inert={!buka}
          className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:hidden ${buka ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        >
          <div className="overflow-hidden">
            <div className="mx-auto max-h-[calc(100dvh-4rem)] max-w-6xl overflow-y-auto border-t border-gray-200 px-4 pb-6 pt-3 sm:px-6">
              {umkm ? (
                <>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white p-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Ikon nama="user" className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{umkm}</p>
                        <p className="text-xs text-emerald-700">Mitra UMKM</p>
                      </div>
                    </div>
                    <Link
                      href="/umkm"
                      onClick={tutup}
                      className="inline-flex min-h-9 items-center rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      Dashboard UMKM
                    </Link>
                  </div>

                  <nav aria-label="Menu UMKM" className="grid gap-1 sm:grid-cols-2">
                    {menuUmkm.map((m) => (
                      <Link
                        key={m.href}
                        href={m.href}
                        onClick={tutup}
                        aria-current={aktif(m.href) ? "page" : undefined}
                        className={`flex min-h-11 items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          aktif(m.href)
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-gray-200 bg-white text-gray-800 hover:bg-gray-50"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Ikon nama={m.ikon} className="h-4 w-4 shrink-0" />
                          <span>{m.label}</span>
                        </span>
                        <Ikon nama="kanan" className="h-4 w-4 text-gray-400" />
                      </Link>
                    ))}
                  </nav>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <CSButton nomor={wa} topik="bantuan" label="Bantuan CS via WhatsApp" className="w-full justify-center sm:w-auto" />
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-4 py-2">
                      <span className="text-sm font-medium text-gray-700">Tampilan</span>
                      <ThemeToggle />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <nav aria-label="Menu seluler" className="flex flex-col">
                    {menuPublik.map((m) => (
                      <Link
                        key={m.href}
                        href={m.href}
                        onClick={tutup}
                        aria-current={aktif(m.href) ? "page" : undefined}
                        className={`flex items-center justify-between border-b border-gray-200 py-3.5 text-base font-medium ${
                          aktif(m.href) ? "text-emerald-700" : "text-gray-800"
                        }`}
                      >
                        <span>{m.label}</span>
                        <Ikon nama="kanan" className="h-4 w-4 text-gray-400" />
                      </Link>
                    ))}
                  </nav>

                  <div className="mt-5 flex flex-col gap-3">
                    <CSButton nomor={wa} topik="bantuan" label="Bantuan CS via WhatsApp" className="w-full justify-center" />
                    <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-2.5">
                      <span className="text-sm font-medium text-gray-700">Tampilan</span>
                      <ThemeToggle />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
