"use client";
import { useActionState } from "react";
import { kirimUlasan } from "@/app/produk/[id]/actions";

export default function FormUlasan({ produkId }) {
  const [s, action, pending] = useActionState(kirimUlasan, null);
  const n = s?.nilai;
  return (
    <form action={action} className="space-y-2 rounded-xl border bg-white p-4">
      <input type="hidden" name="produk_id" value={produkId} />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" /> {/* honeypot */}
      <input name="nama" maxLength={60} placeholder="Nama usaha / pemesan" defaultValue={n?.nama ?? ""} className="w-full rounded border px-3 py-2" />
      <select name="rating" defaultValue={n?.rating ?? "5"} className="rounded border px-3 py-2" aria-label="Rating">
        {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{"★".repeat(r)} ({r})</option>)}
      </select>
      <textarea name="komentar" rows={3} maxLength={500} placeholder="Ceritakan kualitas barang & supplier (5–500 karakter)" defaultValue={n?.komentar ?? ""} className="w-full rounded border px-3 py-2" />
      {s?.error && <p role="alert" className="text-sm text-red-600">{s.error}</p>}
      {s?.sukses && <p role="status" className="text-sm text-green-700">{s.sukses}</p>}
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white disabled:opacity-60">{pending ? "Mengirim..." : "Kirim ulasan"}</button>
    </form>
  );
}
