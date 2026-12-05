"use client";
import Link from "next/link";
import { useApp } from "@/components/AppState";
import { rupiah, templateCS, waUrl } from "@/lib/format";

// US-21: ubah jumlah, hapus, total, kirim semua ke WhatsApp
export default function KeranjangView({ waNomor }) {
  const { siap, cart, total, ubahJumlah, hapus, kosongkan } = useApp();
  if (!siap) return <p className="text-gray-500">Memuat...</p>;
  if (cart.length === 0) return <p className="rounded-lg border border-dashed p-8 text-center text-gray-500">Keranjang kosong. <Link href="/katalog" className="text-emerald-700 underline">Lihat katalog</Link></p>;
  const rincian = cart.map((i, n) => `${n + 1}. ${i.nama}${i.varian ? ` (${i.varian})` : ""} — ${i.jumlah} x ${rupiah(i.harga)} = ${rupiah(i.harga * i.jumlah)}`).join("\n");
  const pesan = templateCS(`Kulakan beberapa item\n${rincian}\nTotal estimasi: ${rupiah(total)}`);
  return (
    <div className="space-y-4">
      <ul className="divide-y rounded-xl border bg-white">
        {cart.map((i) => (
          <li key={i.key} className="flex flex-wrap items-center gap-3 p-3">
            <div className="min-w-0 flex-1"><p className="font-medium">{i.nama}{i.varian && <span className="text-sm text-gray-500"> · {i.varian}</span>}</p><p className="text-sm text-gray-500">{rupiah(i.harga)} / slot</p></div>
            <input type="number" min={1} max={i.maks || 999} value={i.jumlah} onChange={(e) => ubahJumlah(i.key, parseInt(e.target.value, 10))} className="w-20 rounded border px-2 py-1 text-center" aria-label={`Jumlah ${i.nama}`} />
            <p className="w-32 text-right font-semibold">{rupiah(i.harga * i.jumlah)}</p>
            <button onClick={() => hapus(i.key)} className="rounded border border-red-300 px-2 py-1 text-sm text-red-700">Hapus</button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-bold">Total estimasi: {rupiah(total)}</p>
        <div className="flex gap-2">
          <button onClick={kosongkan} className="rounded-lg border px-4 py-2">Kosongkan</button>
          <a href={waUrl(waNomor, pesan)} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-green-600 px-5 py-2 font-semibold text-white">Kirim semua via WhatsApp</a>
        </div>
      </div>
    </div>
  );
}
