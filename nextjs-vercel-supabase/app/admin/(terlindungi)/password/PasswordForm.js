'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { gantiPasswordAction } from './actions';

export function PasswordForm({ wajibGanti }) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(gantiPasswordAction, null);

  useEffect(() => {
    if (state?.status === 401) {
      router.push('/admin/login?pesan=sesi_berakhir');
      return;
    }
    if (state?.ok && state?.wasForced) {
      const timer = setTimeout(() => {
        router.push('/admin');
        router.refresh();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [state, router]);

  return (
    <div className="max-w-lg space-y-4">
      <div className="space-y-1">
        <h1 className="text-[24px] font-extrabold text-primer-900">Ganti Password Admin</h1>
        <p className="text-sm text-teks-redup">
          Gunakan password minimal 12 karakter dengan kombinasi huruf dan angka.
        </p>
      </div>

      {wajibGanti && !state?.ok && (
        <div
          role="status"
          className="rounded-[10px] bg-waspada-100 border border-waspada-700/30 px-4 py-3 text-sm font-medium text-waspada-700"
        >
          Anda masih memakai password sementara. Harap ganti password sebelum membuka dashboard admin.
        </div>
      )}

      <div className="bg-putih border border-garis rounded-[12px] p-5 space-y-4">
        {state?.error && (
          <div
            role="alert"
            className="rounded-[10px] bg-bahaya-100 border border-bahaya-700/30 px-3.5 py-2.5 text-sm font-medium text-bahaya-700"
          >
            {state.error}
          </div>
        )}

        {state?.success && (
          <div
            role="status"
            className="rounded-[10px] bg-sukses-100 border border-sukses-700/30 px-3.5 py-2.5 text-sm font-medium text-sukses-700"
          >
            {state.success}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label htmlFor="oldPassword" className="block text-sm font-bold text-teks mb-1.5">
              Password Lama
            </label>
            <input
              id="oldPassword"
              name="oldPassword"
              type="password"
              autoComplete="current-password"
              required
              className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
            />
          </div>

          <div>
            <label htmlFor="newPassword" className="block text-sm font-bold text-teks mb-1.5">
              Password Baru
            </label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              required
              className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
            />
            <p className="mt-1 text-xs text-teks-redup">
              Minimal 12 karakter, berisi huruf dan angka.
            </p>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-bold text-teks mb-1.5">
              Ulangi Password Baru
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
          >
            {isPending ? 'Menyimpan...' : 'Simpan Password Baru'}
          </button>
        </form>
      </div>
    </div>
  );
}
