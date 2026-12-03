'use server';

import { redirect } from 'next/navigation';
import { klienAdmin } from '../../../lib/supabase/admin';

export async function loginAdminAction(_prevState, formData) {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return { error: 'Masukkan email dan password Anda.' };
  }

  let supabase;
  try {
    supabase = await klienAdmin();
  } catch {
    return { error: 'Konfigurasi layanan masuk belum siap.' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data?.user) {
    return { error: 'Email atau password tidak sesuai.' };
  }

  if (data.user.user_metadata?.wajib_ganti_password) {
    redirect('/admin/password');
  }

  redirect('/admin');
}
