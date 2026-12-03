'use client';

import { useActionState } from 'react';
import { loginAdminAction } from './actions';

export function LoginForm({ pesanNotice }) {
  const [state, formAction, isPending] = useActionState(loginAdminAction, null);

  return (
    <div className="bg-putih border border-garis rounded-[12px] p-6 space-y-5">
      <div className="space-y-1">
        <p className="text-sm font-extrabold text-primer-700">Kulakno</p>
        <h1 className="text-[24px] font-extrabold text-primer-900">Masuk Admin</h1>
        <p className="text-sm text-teks-redup">
          Kelola paket patungan bahan baku dan pembaruan kuota PO.
        </p>
      </div>

      {pesanNotice && !state?.error && (
        <div
          role="status"
          className="rounded-[10px] bg-waspada-100 border border-waspada-700/30 px-3.5 py-2.5 text-sm font-medium text-waspada-700"
        >
          {pesanNotice}
        </div>
      )}

      {state?.error && (
        <div
          role="alert"
          className="rounded-[10px] bg-bahaya-100 border border-bahaya-700/30 px-3.5 py-2.5 text-sm font-medium text-bahaya-700"
        >
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-bold text-teks mb-1.5">
            Email Admin
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-bold text-teks mb-1.5">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-[44px] rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
        >
          {isPending ? 'Memeriksa...' : 'Masuk'}
        </button>
      </form>
    </div>
  );
}
