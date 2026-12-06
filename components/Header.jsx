"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppState";
import ThemeToggle from "@/components/ThemeToggle";
import CSButton from "@/components/CSButton";
import Ikon from "@/components/Ikon";

export default function Header({ nama, wa, umkm }) {
  const { jumlahItem, fav } = useApp();
  const pathname = usePathname();

  // Di panel admin: header ringkas (tanpa Katalog/Favorit/Tentang/Keranjang)
  if (pathname.startsWith("/admin")) {
    return (
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/admin" className="font-display text-xl font-bold text-emerald-700">{nama} <span className="text-sm font-normal text-gray-500">Admin</span></Link>
          <ThemeToggle />
        </div>
      </header>
    );
  }

  const tautan = "whitespace-nowrap hover:text-gray-900 hover:underline underline-offset-4";
  return (
    <header className="header-kaca sticky top-0 z-30 border-b border-gray-200">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="font-display text-lg font-bold tracking-tight text-gray-900">{nama}</Link>
        <nav className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-gray-600">
          <Link href="/katalog" className={tautan}>Katalog</Link>
          <Link href="/favorit" className={tautan}>Favorit{fav.length > 0 && ` (${fav.length})`}</Link>
          <Link href="/tentang" className={tautan}>Tentang</Link>
          <Link href="/umkm" className={tautan}>{umkm ? <><Ikon nama="user" className="mr-1 h-4 w-4" />{umkm}</> : "Masuk UMKM"}</Link>
          <CSButton nomor={wa} topik="bantuan" label="Bantuan CS" className="px-2! py-1!" />
          <Link href="/keranjang" className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition-colors hover:bg-emerald-700"><Ikon nama="keranjang" className="mr-2 h-4 w-4" />Keranjang{jumlahItem > 0 && <span className="ml-1.5 rounded-full bg-white px-1.5 font-mono text-xs text-emerald-800">{jumlahItem}</span>}</Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
