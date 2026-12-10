"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/components/AppState";

// Bilah melayang saat ada item yang dipilih untuk dibandingkan (maks 2; pilihan ke-3 menggantikan yang lama)
export default function BandingBar() {
  const { banding, kosongBanding } = useApp();
  const pathname = usePathname();
  if (banding.length === 0 || pathname.startsWith("/admin") || pathname.startsWith("/supplier")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-center gap-3 border-t bg-white p-3 text-sm shadow-lg">
      <span>{banding.length}/2 item dipilih</span>
      <Link href="/bandingkan" className={`rounded-lg px-4 py-1.5 font-semibold text-white ${banding.length === 2 ? "bg-emerald-600" : "pointer-events-none bg-gray-400"}`}>Bandingkan</Link>
      <button onClick={kosongBanding} className="rounded border px-3 py-1.5">Reset</button>
    </div>
  );
}
