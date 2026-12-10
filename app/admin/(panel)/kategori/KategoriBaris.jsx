"use client";
import { useActionState } from "react";
import { ubahKategori, hapusKategori } from "./actions";

export default function KategoriBaris({ k, jumlah }) {
  const [u, ubah, pu] = useActionState(ubahKategori, null);
  const [h, hapus, ph] = useActionState(hapusKategori, null);
  return (
    <li className="space-y-2 p-3.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <form action={ubah} className="flex flex-1 gap-2">
          <input type="hidden" name="id" value={k.id} />
          <input name="nama" defaultValue={k.nama} className="min-w-0 flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:border-emerald-800" aria-label="Nama kategori" />
          <button disabled={pu} className="inline-flex min-h-9 items-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 transition-colors hover:bg-gray-50 disabled:opacity-60">Simpan</button>
        </form>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="font-mono text-xs tabular-nums text-gray-500">{jumlah} produk</span>
          <form action={hapus} onSubmit={(e) => { if (!confirm(`Hapus kategori "${k.nama}"?`)) e.preventDefault(); }}>
            <input type="hidden" name="id" value={k.id} />
            <button disabled={ph} className="inline-flex min-h-9 items-center rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50 disabled:opacity-60">Hapus</button>
          </form>
        </div>
      </div>
      {(u?.error || h?.error) && <p role="alert" className="text-xs text-red-600">{u?.error || h?.error}</p>}
      {u?.sukses && <p className="text-xs text-green-700">{u.sukses}</p>}
    </li>
  );
}
