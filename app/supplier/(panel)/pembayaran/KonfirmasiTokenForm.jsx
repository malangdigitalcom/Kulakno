"use client";
import { useActionState } from "react";
import { konfirmasiBayarPoSupplier } from "./actions";

export default function KonfirmasiTokenForm({ id }) {
  const [state, action, pending] = useActionState(konfirmasiBayarPoSupplier, null);

  return (
    <form action={action} className="space-y-1.5">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-col gap-1.5 sm:flex-row">
        <input
          name="token"
          required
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
  );
}
