'use server';

import { revalidatePath } from 'next/cache';
import { wajibAdminAction } from '../../../../lib/auth';
import { validasiPasswordBaru } from '../../../../lib/validasi';

export async function gantiPasswordAction(_prevState, formData) {
  const auth = await wajibAdminAction({ izinkanPasswordSementara: true });
  if (!auth.ok) {
    return { ok: false, status: auth.status, error: auth.error, success: null };
  }

  const oldPassword = String(formData.get('oldPassword') || '');
  const newPassword = String(formData.get('newPassword') || '');
  const confirmPassword = String(formData.get('confirmPassword') || '');

  if (!oldPassword) {
    return {
      ok: false,
      status: 400,
      error: 'Masukkan password lama terlebih dahulu.',
      success: null,
    };
  }

  if (newPassword === oldPassword) {
    return {
      ok: false,
      status: 400,
      error: 'Password baru tidak boleh sama dengan password lama.',
      success: null,
    };
  }

  const pwErr = validasiPasswordBaru(newPassword);
  if (pwErr) {
    return { ok: false, status: 400, error: pwErr, success: null };
  }

  if (newPassword !== confirmPassword) {
    return {
      ok: false,
      status: 400,
      error: 'Konfirmasi password baru tidak sesuai.',
      success: null,
    };
  }

  // Verifikasi password lama lewat signInWithPassword sebelum updateUser
  const { error: verifyErr } = await auth.supabase.auth.signInWithPassword({
    email: auth.user.email,
    password: oldPassword,
  });

  if (verifyErr) {
    return {
      ok: false,
      status: 400,
      error: 'Password lama tidak sesuai.',
      success: null,
    };
  }

  const wasForced = Boolean(auth.user.user_metadata?.wajib_ganti_password);

  const { error: updateErr } = await auth.supabase.auth.updateUser({
    password: newPassword,
    data: { wajib_ganti_password: false },
  });

  if (updateErr) {
    console.error('Gagal mengganti password:', updateErr.message);
    return {
      ok: false,
      status: 500,
      error: 'Gagal memperbarui password. Coba kombinasi lain.',
      success: null,
    };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/password');

  return {
    ok: true,
    status: 200,
    error: null,
    success: 'Password berhasil diperbarui.',
    wasForced,
  };
}
