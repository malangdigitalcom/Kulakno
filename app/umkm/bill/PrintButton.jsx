"use client";
export default function PrintButton() {
  return <button onClick={() => window.print()} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white print:hidden">🖨 Cetak / Simpan PDF</button>;
}
