"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Footer publik; disembunyikan di panel admin
export default function Footer({ nama, jamBuka }) {
  if (usePathname().startsWith("/admin")) return null;
  return (
    <footer className="mt-10 border-t border-gray-200 py-8 text-sm text-gray-600">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p><span className="font-display font-semibold text-gray-900">{nama}</span> · Kulakan Patungan UMKM</p>
        <p>© {new Date().getFullYear()} {nama} · {jamBuka}</p>
        <Link href="/tentang" className="underline-offset-4 hover:text-gray-900 hover:underline">Tentang {nama}</Link>
      </div>
    </footer>
  );
}