"use client";
import { useActionState } from "react";
import { ubahKategori, hapusKategori } from "./actions";

export default function KategoriBaris({ k, jumlah }) {
  const [u, ubah, pu] = useActionState(ubahKategori, null);
  const [h, hapus, ph] = useActionState(hapusKategori, null);
  return (
    <li className="space-y-1 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <form action={ubah} className="flex flex-1 gap-2">
          <input type="hidden" name="id" value={k.id} />
          <input name="nama" defaultValue={k.nama} className="min-w-0 flex-1 rounded border px-2 py-1" aria-label="Nama kategori" />
          <button disabled={pu} className="rounded border px-3 py-1 text-sm">Simpan</button>
        </form>
        <span className="text-xs text-gray-500">{jumlah} produk</span>
        <form action={hapus} onSubmit={(e) => { if (!confirm(`Hapus kategori "${k.nama}"?`)) e.preventDefault(); }}>
          <input type="hidden" name="id" value={k.id} />
          <button disabled={ph} className="rounded border border-red-300 px-3 py-1 text-sm text-red-700">Hapus</button>
        </form>
      </div>
      {(u?.error || h?.error) && <p role="alert" className="text-xs text-red-600">{u?.error || h?.error}</p>}
      {u?.sukses && <p className="text-xs text-green-700">{u.sukses}</p>}
    </li>
  );
}
