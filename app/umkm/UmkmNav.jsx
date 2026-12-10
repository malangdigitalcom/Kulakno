"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Ikon from "@/components/Ikon";

const MENU_UMKM = [
  { href: "/umkm", label: "Dashboard & PO", ikon: "struk" },
  { href: "/umkm/hpp", label: "Simulasi HPP", ikon: "kalkulator" },
  { href: "/katalog", label: "Katalog", ikon: "paket" },
  { href: "/favorit", label: "Favorit", ikon: "hati" },
];

export default function UmkmNav() {
  const pathname = usePathname();
  const aktif = (href) =>
    href === "/umkm"
      ? pathname === "/umkm" ||
        pathname.startsWith("/umkm/bayar") ||
        pathname.startsWith("/umkm/bill") ||
        pathname.startsWith("/umkm/pesan") ||
        pathname.startsWith("/umkm/konfirmasi") ||
        pathname.startsWith("/umkm/refund")
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label="Navigasi akun UMKM" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0 print:hidden">
      {MENU_UMKM.map((m) => {
        const isAktif = aktif(m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={isAktif ? "page" : undefined}
            className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              isAktif
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            <Ikon nama={m.ikon} className="h-3.5 w-3.5 shrink-0" />
            <span>{m.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
