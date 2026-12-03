import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/AdminLayout.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { validasiPasswordBaru } from '../../shared/validasi.ts';

export function AdminPasswordPage() {
  const { admin, authFetch, markPasswordChanged } = useAuth();
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!oldPassword) {
      setError('Masukkan password lama terlebih dahulu.');
      return;
    }

    const pwErr = validasiPasswordBaru(newPassword);
    if (pwErr) {
      setError(pwErr);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak sesuai.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/ganti-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error || 'Gagal mengganti password.');
        return;
      }

      const wasForced = admin?.mustChangePassword;
      markPasswordChanged();
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess(json.message || 'Password berhasil diperbarui.');
      if (wasForced) {
        setTimeout(() => {
          navigate('/admin', { replace: true });
        }, 800);
      }
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-lg space-y-4">
        <div className="space-y-1">
          <h1 className="text-[24px] font-extrabold text-primer-900">Ganti Password Admin</h1>
          <p className="text-sm text-teks-redup">
            Gunakan password minimal 12 karakter dengan kombinasi huruf dan angka.
          </p>
        </div>

        {admin?.mustChangePassword && (
          <div
            role="status"
            className="rounded-[10px] bg-waspada-100 border border-waspada-700/30 px-4 py-3 text-sm font-medium text-waspada-700"
          >
            Anda masih memakai password sementara. Harap ganti password sebelum membuka dashboard admin.
          </div>
        )}

        <div className="bg-putih border border-garis rounded-[12px] p-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-[10px] bg-bahaya-100 border border-bahaya-700/30 px-3.5 py-2.5 text-sm font-medium text-bahaya-700"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="rounded-[10px] bg-sukses-100 border border-sukses-700/30 px-3.5 py-2.5 text-sm font-medium text-sukses-700"
            >
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="old-pw" className="block text-sm font-bold text-teks mb-1.5">
                Password Lama
              </label>
              <input
                id="old-pw"
                type="password"
                autoComplete="current-password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
              />
            </div>

            <div>
              <label htmlFor="new-pw" className="block text-sm font-bold text-teks mb-1.5">
                Password Baru
              </label>
              <input
                id="new-pw"
                type="password"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
              />
              <p className="mt-1 text-xs text-teks-redup">
                Minimal 12 karakter, berisi huruf dan angka.
              </p>
            </div>

            <div>
              <label htmlFor="confirm-pw" className="block text-sm font-bold text-teks mb-1.5">
                Ulangi Password Baru
              </label>
              <input
                id="confirm-pw"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-11 px-3 rounded-[10px] border border-garis bg-putih text-base text-teks focus:outline-none focus:ring-2 focus:ring-primer-700"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-5 rounded-[10px] bg-primer-700 hover:bg-primer-900 text-putih text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Password Baru'}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
