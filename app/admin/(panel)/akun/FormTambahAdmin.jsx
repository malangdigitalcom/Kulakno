"use client";
import { useActionState } from "react";
import { tambahAdmin } from "./actions";

export default function FormTambahAdmin() {
  const [s, action, pending] = useActionState(tambahAdmin, null);
  return (
    <form action={action} className="max-w-xl space-y-2.5 rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input name="email" type="email" placeholder="Email admin baru" className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800" />
        <input name="password" type="password" placeholder="Password sementara (min 8)" className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800" />
        <button disabled={pending} className="min-h-10 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">Tambah</button>
      </div>
      {s?.error && <p role="alert" className="text-sm text-red-600">{s.error}</p>}
      {s?.sukses && <p role="status" className="text-sm text-green-700">{s.sukses}</p>}
    </form>
  );
}
