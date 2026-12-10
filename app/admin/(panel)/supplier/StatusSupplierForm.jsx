"use client";
import { useActionState } from "react";
import { ubahStatusSupplier } from "./actions";

export default function StatusSupplierForm({ id, terverifikasi, aktif }) {
  const [state, action, pending] = useActionState(ubahStatusSupplier, null);

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1.5">
        <form action={action}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="aksi" value={terverifikasi ? "batal_verifikasi" : "verifikasi"} />
          <button
            type="submit"
            disabled={pending}
            className={`inline-flex min-h-8 items-center rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
              terverifikasi
                ? "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {terverifikasi ? "Cabut Verifikasi" : "Verifikasi"}
          </button>
        </form>

        <form action={action}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="aksi" value={aktif ? "nonaktif" : "aktif"} />
          <button
            type="submit"
            disabled={pending}
            className={`inline-flex min-h-8 items-center rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
              aktif
                ? "border-red-300 bg-white text-red-700 hover:bg-gray-50"
                : "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-white"
            }`}
          >
            {aktif ? "Nonaktifkan" : "Aktifkan"}
          </button>
        </form>
      </div>
      {state?.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
    </div>
  );
}
