"use client";
import { useActionState } from "react";
import { tambahVarian } from "./actions";

export default function FormVarian({ produkId }) {
  const [s, action, pending] = useActionState(tambahVarian, null);
  return (
    <form action={action} className="flex flex-col gap-2 rounded-xl border bg-white p-3 sm:flex-row">
      <input type="hidden" name="produk_id" value={produkId} />
      <input name="nama" placeholder="Nama varian (mis. 1 dus isi 10)" className="flex-1 rounded border px-3 py-2" />
      <input name="harga" inputMode="numeric" placeholder="Harga (Rp)" className="rounded border px-3 py-2" />
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">Tambah</button>
      {s?.error && <p role="alert" className="text-sm text-red-600">{s.error}</p>}
    </form>
  );
}
