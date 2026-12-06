"use client";
import Ikon from "@/components/Ikon";
export default function PrintButton() {
  return <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white print:hidden"><Ikon nama="printer" />Cetak / Simpan PDF</button>;
}
