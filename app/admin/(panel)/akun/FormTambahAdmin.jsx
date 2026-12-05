"use client";
import { useActionState } from "react";
import { tambahAdmin } from "./actions";

export default function FormTambahAdmin() {
  const [s, action, pending] = useActionState(tambahAdmin, null);
  return (
    <form action={action} className="flex max-w-xl flex-col gap-2 rounded-xl border bg-white p-4 sm:flex-row">
      <input name="email" type="email" placeholder="Email admin baru" className="flex-1 rounded border px-3 py-2" />
      <input name="password" type="password" placeholder="Password sementara (min 8)" className="flex-1 rounded border px-3 py-2" />
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">Tambah</button>
      {s?.error && <p role="alert" className="text-sm text-red-600">{s.error}</p>}
      {s?.sukses && <p role="status" className="text-sm text-green-700">{s.sukses}</p>}
    </form>
  );
}
