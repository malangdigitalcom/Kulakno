"use client";
import { useActionState } from "react";
import { buatPesanan } from "./actions";

export default function FormPesan({ produkId, varianId, jumlah }) {
  const [s, action, pending] = useActionState(buatPesanan, null);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="produk" value={produkId} /><input type="hidden" name="varian" value={varianId} /><input type="hidden" name="jumlah" value={jumlah} />
      {s?.error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{s.error}</p>}
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white disabled:opacity-60">{pending ? "Memproses..." : "Konfirmasi pesan slot & lanjut bayar DP"}</button>
    </form>
  );
}
