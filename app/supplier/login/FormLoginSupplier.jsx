"use client";
import { useActionState } from "react";
import { masukSupplier } from "../actions";

export default function FormLoginSupplier({ next }) {
  const [s, action, pending] = useActionState(masukSupplier, null);
  return (
    <form action={action} className="space-y-3.5">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-medium text-gray-800">
        Email
        <input
          name="email"
          type="email"
          required
          defaultValue={s?.email ?? ""}
          autoComplete="username"
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800"
        />
      </label>
      <label className="block text-sm font-medium text-gray-800">
        Password
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800"
        />
      </label>
      {s?.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{s.error}</p>}
      <button
        disabled={pending}
        className="min-h-10 w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
      >
        {pending ? "Memproses..." : "Masuk Portal Supplier"}
      </button>
    </form>
  );
}
