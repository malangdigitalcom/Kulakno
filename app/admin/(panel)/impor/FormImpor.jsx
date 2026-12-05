"use client";
import { useActionState } from "react";
import { imporCsv } from "./actions";

export default function FormImpor() {
  const [s, action, pending] = useActionState(imporCsv, null);
  return (
    <div className="max-w-xl space-y-3">
      <form action={action} className="space-y-2 rounded-xl border bg-white p-4">
        <input type="file" name="file" accept=".csv,text/csv" className="w-full rounded border px-3 py-2" />
        <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white disabled:opacity-60">{pending ? "Memproses..." : "Impor"}</button>
      </form>
      {s?.error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{s.error}</p>}
      {s?.berhasil !== undefined && (
        <div className="rounded-xl border bg-white p-3 text-sm">
          <p className="text-green-700">✔ Berhasil: {s.berhasil} baris</p>
          <p className="text-red-700">✘ Gagal: {s.gagal.length} baris</p>
          <ul className="mt-1 list-disc pl-5">{s.gagal.map((g) => <li key={g.baris}>Baris {g.baris}: {g.pesan}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
