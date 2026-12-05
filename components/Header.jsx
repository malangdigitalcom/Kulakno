"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/AppState";
import ThemeToggle from "@/components/ThemeToggle";
import CSButton from "@/components/CSButton";

export default function Header({ nama, wa, umkm }) {
  const { jumlahItem, fav } = useApp();
  const pathname = usePathname();

  // Di panel admin: header ringkas (tanpa Katalog/Favorit/Tentang/Keranjang)
  if (pathname.startsWith("/admin")) {
    return (
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/admin" className="text-xl font-bold text-emerald-700">{nama} <span className="text-sm font-normal text-gray-500">Admin</span></Link>
          <ThemeToggle />
        </div>
      </header>
    );
  }

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-emerald-700">{nama}</Link>
        <nav className="ml-auto flex flex-wrap items-center gap-3 text-sm">
          <Link href="/katalog">Katalog</Link>
          <Link href="/favorit">Favorit{fav.length > 0 && ` (${fav.length})`}</Link>
          <Link href="/tentang">Tentang</Link>
          <Link href="/umkm">{umkm ? `👤 ${umkm}` : "Masuk UMKM"}</Link>
          <CSButton nomor={wa} topik="bantuan" label="Bantuan CS" className="px-2! py-1!" />
          <Link href="/keranjang" className="rounded bg-emerald-600 px-3 py-1 text-white">🛒 Keranjang{jumlahItem > 0 && <span className="ml-1 rounded-full bg-white px-1.5 text-emerald-700">{jumlahItem}</span>}</Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}