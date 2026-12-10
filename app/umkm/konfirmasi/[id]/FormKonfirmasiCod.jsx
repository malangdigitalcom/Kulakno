"use client";
import { useActionState, useState } from "react";
import { METODE_LUNAS, nomorBayarCod } from "@/lib/po";
import { rupiah } from "@/lib/format";
import { lunasiDanTerimaPesanan } from "../../actions";
import Ikon from "@/components/Ikon";

export default function FormKonfirmasiCod({
  id,
  kodeInvoice,
  sisaCod,
  kodePrefill = "",
  cocokPrefill = false,
}) {
  const [state, action, pending] = useActionState(lunasiDanTerimaPesanan, null);
  const [kode, setKode] = useState(kodePrefill);

  return (
    <form action={action} className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <input type="hidden" name="id" value={id} />

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-gray-800">
          Kode Konfirmasi / Barcode Surat Jalan
          <input
            name="kode"
            type="text"
            required
            value={kode}
            onChange={(e) => setKode(e.target.value.toUpperCase())}
            placeholder="Contoh: KLN-A1B2C3D4"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm uppercase tracking-wider focus:border-emerald-800"
          />
        </label>

        {kodePrefill && cocokPrefill && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
            <Ikon nama="centang" className="h-3.5 w-3.5" />
            <span>Barcode cocok dengan akun UMKM &amp; Surat Jalan.</span>
          </p>
        )}
        {kodePrefill && !cocokPrefill && (
          <p role="alert" className="text-xs font-medium text-red-600">
            Kode dari barcode tidak cocok dengan Surat Jalan pesanan ini. Periksa kembali surat jalan Anda.
          </p>
        )}
      </div>

      <fieldset className="space-y-2 text-sm">
        <legend className="mb-1 font-semibold text-gray-900">
          Metode Pelunasan Sisa COD ({rupiah(sisaCod)}) — Simulasi
        </legend>
        {METODE_LUNAS.map((m, i) => (
          <label
            key={m.id}
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 transition-colors hover:bg-white"
          >
            <input type="radio" name="metode" value={m.id} defaultChecked={i === 0} className="mt-1 shrink-0" />
            <div className="min-w-0">
              <p className="font-medium text-gray-900">{m.label}</p>
              <p className="mt-0.5 font-mono text-xs text-gray-500">
                Kode Bayar: {nomorBayarCod(m.id, kodeInvoice)}
              </p>
            </div>
          </label>
        ))}
      </fieldset>

      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="min-h-11 w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Memproses pelunasan..." : "Konfirmasi Terima & Simulasikan Bayar Lunas COD"}
      </button>
    </form>
  );
}
