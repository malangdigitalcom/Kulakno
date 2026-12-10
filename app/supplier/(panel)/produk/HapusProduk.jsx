"use client";
import { useActionState } from "react";
import { hapusProdukSupplier } from "./actions";

export default function HapusProduk({ id, nama }) {
  const [state, action, pending] = useActionState(hapusProdukSupplier, null);
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(`Hapus "${nama}"? Tindakan ini tidak bisa dibatalkan.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button
        disabled={pending}
        className="inline-flex min-h-8 items-center rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
      >
        {pending ? "..." : "Hapus"}
      </button>
      {state?.error && <p role="alert" className="mt-1 max-w-48 text-xs text-red-600">{state.error}</p>}
    </form>
  );
}
