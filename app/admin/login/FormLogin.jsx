"use client";
import { useActionState } from "react";
import { masuk } from "./actions";

export default function FormLogin() {
  const [state, action, pending] = useActionState(masuk, null);
  return (
    <form action={action} className="space-y-3">
      <label className="block text-sm font-medium">Email
        <input name="email" type="email" required defaultValue={state?.email ?? ""} autoComplete="username" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      <label className="block text-sm font-medium">Password
        <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-lg border px-3 py-2" />
      </label>
      {state?.error && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-emerald-600 py-2 font-semibold text-white disabled:opacity-60">
        {pending ? "Memproses..." : "Masuk"}
      </button>
    </form>
  );
}
