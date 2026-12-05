"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/AppState";
import Foto from "@/components/Foto";
import { rupiah } from "@/lib/format";
import { produkByIds } from "@/app/favorit/actions";

// US-37: dua item berdampingan; item yang tidak ada ditandai jelas dan bisa dihapus/diganti
export default function BandingkanView() {
  const { siap, banding, hapusBanding, kosongBanding } = useApp();
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!siap) return;
    let batal = false;
    produkByIds(banding).then((r) => { if (!batal) setData(r); }).catch(() => { if (!batal) setData([]); });
    return () => { batal = true; };
  }, [siap, banding]);
  if (!siap || data === null) return <p className="text-gray-500">Memuat...</p>;
  if (banding.length === 0) return <p className="rounded-lg border border-dashed p-8 text-center text-gray-500">Belum ada item dipilih. Tekan “⚖ Bandingkan” pada kartu produk (maksimal 2). <Link href="/katalog" className="text-emerald-700 underline">Ke katalog</Link></p>;
  return (
    <div className="space-y-3">
      <div className="grid gap-4 md:grid-cols-2">
        {banding.map((id) => {
          const p = data.find((x) => x.id === id);
          return (
            <div key={id} className="space-y-2 rounded-xl border bg-white p-4">
              {!p ? <p className="text-red-600">Item tidak ditemukan atau sudah tidak aktif.</p> : (
                <>
                  <Foto src={p.foto_url} alt={p.nama} className="h-48 w-full rounded-lg" />
                  <p className="text-xs font-medium text-emerald-700">{p.kategori?.nama ?? "Tanpa kategori"}</p>
                  <Link href={`/produk/${p.id}`} className="block font-bold hover:underline">{p.nama}</Link>
                  <p className="font-bold text-emerald-700">{rupiah(p.harga)} / slot</p>
                  <p className="whitespace-pre-line text-sm text-gray-700">{p.deskripsi || "Belum ada deskripsi."}</p>
                </>
              )}
              <button onClick={() => hapusBanding(id)} className="rounded border px-3 py-1 text-sm">Hapus / ganti item ini</button>
            </div>
          );
        })}
      </div>
      {banding.length < 2 && <p className="text-sm text-gray-500">Pilih satu item lagi dari katalog untuk dibandingkan.</p>}
      <button onClick={kosongBanding} className="rounded border px-3 py-1 text-sm">Reset perbandingan</button>
    </div>
  );
}
