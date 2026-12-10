"use client";
import { useActionState } from "react";
import { imporCsv } from "./actions";
import Ikon from "@/components/Ikon";

export default function FormImpor() {
  const [s, action, pending] = useActionState(imporCsv, null);
  return (
    <div className="max-w-xl space-y-3">
      <form action={action} className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
        <input type="file" name="file" accept=".csv,text/csv" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        <button disabled={pending} className="min-h-10 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">{pending ? "Memproses..." : "Impor"}</button>
      </form>
      {s?.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{s.error}</p>}
      {s?.berhasil !== undefined && (
        <div className="space-y-1.5 rounded-xl border border-gray-200 bg-white p-4 text-sm">
          <p className="flex items-center gap-1.5 text-green-700"><Ikon nama="centang" />Berhasil: {s.berhasil} baris</p>
          <p className="flex items-center gap-1.5 text-red-700"><Ikon nama="silang" />Gagal: {s.gagal.length} baris</p>
          {s.gagal.length > 0 && <ul className="mt-1 list-disc pl-5 text-xs text-gray-700">{s.gagal.map((g) => <li key={g.baris}>Baris {g.baris}: {g.pesan}</li>)}</ul>}
        </div>
      )}
    </div>
  );
}
