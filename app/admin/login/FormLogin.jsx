"use client";
import { useActionState } from "react";
import { masuk } from "./actions";

export default function FormLogin() {
  const [state, action, pending] = useActionState(masuk, null);
  return (
    <form action={action} className="space-y-3">
      <label className="block text-sm font-medium">Email
        <input name="email" type="email" required defaultValue={state?.email ?? ""} autoComplete="username" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800" />
      </label>
      <label className="block text-sm font-medium">Password
        <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-800" />
      </label>
      {state?.error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="min-h-10 w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Memproses..." : "Masuk"}
      </button>
    </form>
  );
}
