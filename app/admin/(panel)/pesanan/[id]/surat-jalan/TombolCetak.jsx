"use client";
import Ikon from "@/components/Ikon";

export default function TombolCetak() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 print:hidden"
    >
      <Ikon nama="printer" className="h-4 w-4" />
      <span>Cetak Surat Jalan &amp; Bon Sisa</span>
    </button>
  );
}
