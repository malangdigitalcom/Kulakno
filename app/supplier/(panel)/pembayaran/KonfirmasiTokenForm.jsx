"use client";
import { useActionState, useState } from "react";
import { konfirmasiBayarPoSupplier } from "./actions";

export default function KonfirmasiTokenForm({ id, simulasiToken = null }) {
  const [state, action, pending] = useActionState(konfirmasiBayarPoSupplier, null);
  const [token, setToken] = useState("");
  const [tersalin, setTersalin] = useState(false);

  async function salinSimulasi() {
    if (!simulasiToken) return;
    try {
      await navigator.clipboard.writeText(simulasiToken);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      /* abaikan bila clipboard diblokir */
    }
  }

  return (
    <div className="space-y-2">
      {simulasiToken && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-emerald-700">Token Admin (simulasi):</span>
            <span className="font-mono font-bold tracking-wider text-gray-900">{simulasiToken}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={salinSimulasi}
              className="rounded border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-700 hover:bg-gray-50"
            >
              {tersalin ? "Tersalin" : "Salin"}
            </button>
            <button
              type="button"
              onClick={() => setToken(simulasiToken)}
              className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
            >
              Pakai
            </button>
          </div>
        </div>
      )}

      <form action={action} className="space-y-1.5">
        <input type="hidden" name="id" value={id} />
        <div className="flex flex-col gap-1.5 sm:flex-row">
          <input
            name="token"
            required
            value={token}
            onChange={(e) => setToken(e.target.value.toUpperCase())}
            placeholder="Token dari Admin (SUP-XXXXXX)"
            maxLength={16}
            autoComplete="off"
            className="h-9 flex-1 rounded-lg border border-gray-300 bg-white px-2.5 font-mono text-xs uppercase tracking-wider text-gray-900 focus:border-emerald-800"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            {pending ? "Memeriksa..." : "Konfirmasi Terima"}
          </button>
        </div>
        {state?.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
        {state?.sukses && (
          <p className="text-xs font-medium text-emerald-700">Token valid. Pembayaran PO selesai.</p>
        )}
      </form>
    </div>
  );
}
