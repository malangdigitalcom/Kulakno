"use client";
import { useActionState } from "react";
import { hapusProduk } from "./actions";

export default function HapusProduk({ id, nama }) {
  const [state, action, pending] = useActionState(hapusProduk, null);
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(`Hapus "${nama}"? Tindakan ini tidak bisa dibatalkan.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button disabled={pending} className="rounded border border-red-300 px-2 py-1 text-red-700 disabled:opacity-50">{pending ? "..." : "Hapus"}</button>
      {state?.error && <p role="alert" className="mt-1 max-w-48 text-xs text-red-600">{state.error}</p>}
    </form>
  );
}
