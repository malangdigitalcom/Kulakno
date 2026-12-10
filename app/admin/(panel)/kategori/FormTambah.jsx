"use client";
import { useActionState } from "react";
import { tambahKategori } from "./actions";

export default function FormTambah() {
  const [s, action, pending] = useActionState(tambahKategori, null);
  return (
    <form action={action} className="space-y-2 rounded-xl border border-gray-200 bg-white p-3.5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input name="nama" placeholder="Nama kategori baru" aria-label="Nama kategori baru" className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800" />
        <button disabled={pending} className="min-h-10 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">Tambah</button>
      </div>
      {s?.error && <p role="alert" className="text-sm text-red-600">{s.error}</p>}
    </form>
  );
}
