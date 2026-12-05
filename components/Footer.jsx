"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Footer publik; disembunyikan di panel admin
export default function Footer({ nama, jamBuka }) {
  if (usePathname().startsWith("/admin")) return null;
  return (
    <footer className="mt-10 border-t bg-white py-6 text-center text-sm text-gray-500">
      <p>© {new Date().getFullYear()} {nama} · {jamBuka}</p>
      <p><Link href="/tentang" className="underline">Tentang {nama}</Link></p>
    </footer>
  );
}