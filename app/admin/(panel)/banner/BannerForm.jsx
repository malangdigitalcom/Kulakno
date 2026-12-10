"use client";
import { useActionState } from "react";
import { simpanBanner } from "./actions";

const c = "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800";
export default function BannerForm({ awal }) {
  const [s, action, pending] = useActionState(simpanBanner, null);
  const v = s?.values ?? awal, e = s?.errors ?? {};
  return (
    <form action={action} className="grid max-w-xl gap-3 rounded-xl border border-gray-200 bg-white p-4">
      {awal.id && <input type="hidden" name="id" value={awal.id} />}
      <div><input name="judul" defaultValue={v.judul} placeholder="Judul banner" className={c} />{e.judul && <p className="mt-1 text-xs text-red-600">{e.judul}</p>}</div>
      <textarea name="teks" defaultValue={v.teks} rows={2} placeholder="Teks (mis. PO ditutup 15 Des)" className={c} />
      <div><input name="gambar_url" defaultValue={v.gambar_url ?? ""} placeholder="URL gambar (opsional)" className={c} />{e.gambar_url && <p className="mt-1 text-xs text-red-600">{e.gambar_url}</p>}</div>
      <div><input name="tautan" defaultValue={v.tautan ?? ""} placeholder="Tautan (/produk/... atau https://...)" className={c} />{e.tautan && <p className="mt-1 text-xs text-red-600">{e.tautan}</p>}</div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="aktif" defaultChecked={v.aktif ?? true} /> Aktif</label>
      <button disabled={pending} className="min-h-10 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">{awal.id ? "Simpan perubahan" : "Tambah banner"}</button>
    </form>
  );
}
