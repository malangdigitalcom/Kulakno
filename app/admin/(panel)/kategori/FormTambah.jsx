"use client";
import { useActionState } from "react";
import { tambahKategori } from "./actions";

export default function FormTambah() {
  const [s, action, pending] = useActionState(tambahKategori, null);
  return (
    <form action={action} className="mb-4 flex gap-2">
      <input name="nama" placeholder="Nama kategori baru" className="flex-1 rounded border px-3 py-2" />
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">Tambah</button>
      {s?.error && <p role="alert" className="self-center text-sm text-red-600">{s.error}</p>}
    </form>
  );
}
