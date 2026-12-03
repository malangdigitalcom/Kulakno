import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { validasiPasswordBaru } from '../../shared/validasi.ts';

export function AdminLoginPage() {
  const { token, admin, login, setupFirstAdmin, sessionExpiredMessage } = useAuth();
  const navigate = useNavigate();

  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token && admin) {
      navigate(admin.mustChangePassword ? '/admin/password' : '/admin', { replace: true });
    }
  }, [token, admin, navigate]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth-status')
      .then((res) => res.json())
      .then((json: { needsSetup?: boolean }) => {
        if (active) setNeedsSetup(Boolean(json.needsSetup));
      })
      .catch(() => {
        if (active) setNeedsSetup(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsSetup) {
      if (!email.trim()) {
        setError('Masukkan email admin.');
        return;
      }
      const pwErr = validasiPasswordBaru(password);
      if (pwErr) {
        setError(pwErr);
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak cocok.');
        return;
      }
      setSubmitting(true);
      const res = await setupFirstAdmin(email, password);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate('/admin', { replace: true });
      return;
    }

    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(res.mustChangePassword ? '/admin/password' : '/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-kertas flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 text-sm font-bold text-primer-700 hover:bg-primer-100 rounded-[10px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke katalog</span>
          </Link>
          <span className="text-lg font-extrabold text-primer-700">Kulakno</span>
        </div>

        <main className="bg-putih border border-garis rounded-[12px] p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="w-10 h-10 rounded-[10px] bg-primer-100 text-primer-700 inline-flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-extrabold text-primer-900">
              {needsSetup ? 'Aktivasi Akun Admin Awal' : 'Masuk Admin Kulakno'}
            </h1>
            <p className="text-sm text-teks-redup">
              {needsSetup
                ? 'Belum ada akun admin terdaftar. Buat satu akun pengelola katalog dengan password minimal 12 karakter (kombinasi huruf dan angka).'
                : 'Masuk untuk mengelola paket patungan, kuota PO, dan catatan internal.'}
            </p>
          </div>

          {sessionExpiredMessage && !error && (
            <div
              role="alert"
              className="rounded-[10px] bg-waspada-100 border border-waspada-700/30 px-3.5 py-2.5 text-sm font-medium text-waspada-700"
            >
              {sessionExpiredMessage}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-[10px] bg-bahaya-100 border border-bahaya-700/30 px-3.5 py-2.5 text-sm font-medium text-bahaya-700"
            >
              {error}
            </div>
          )}

          {needsSetup === null ? (
            <p className="text-sm text-teks-redup">Memuat formulir...</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm font-bold text-teks mb-1.5">
                  Email Admin
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
                  placeholder="admin@usahaanda.id"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-sm font-bold text-teks mb-1.5">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
                />
                {needsSetup && (
                  <p className="mt-1 text-xs text-teks-redup">
                    Minimal 12 karakter dan wajib mengandung huruf serta angka.
                  </p>
                )}
              </div>

              {needsSetup && (
                <div>
                  <label
                    htmlFor="admin-confirm-password"
                    className="block text-sm font-bold text-teks mb-1.5"
                  >
                    Ulangi Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] px-4 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-base font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'Memproses...'
                  : needsSetup
                  ? 'Buat Akun Admin & Masuk'
                  : 'Masuk'}
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
