import { redirect } from 'next/navigation';
import { klienAdmin } from './supabase/admin';

export async function wajibAdmin(options = { izinkanPasswordSementara: false }) {
  const supabase = await klienAdmin();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/admin/login?pesan=sesi_berakhir');
  }

  const wajibGanti = Boolean(user.user_metadata?.wajib_ganti_password);
  if (wajibGanti && !options.izinkanPasswordSementara) {
    redirect('/admin/password');
  }

  return { supabase, user, wajibGanti };
}

export async function wajibAdminAction(options = { izinkanPasswordSementara: false }) {
  try {
    const supabase = await klienAdmin();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return {
        ok: false,
        status: 401,
        error: 'Sesi Anda berakhir. Silakan masuk lagi.',
        supabase: null,
        user: null,
      };
    }

    const wajibGanti = Boolean(user.user_metadata?.wajib_ganti_password);
    if (wajibGanti && !options.izinkanPasswordSementara) {
      return {
        ok: false,
        status: 403,
        error: 'Harap ganti password sementara terlebih dahulu.',
        supabase: null,
        user: null,
      };
    }

    return { ok: true, status: 200, error: null, supabase, user };
  } catch {
    return {
      ok: false,
      status: 503,
      error: 'Konfigurasi layanan admin belum siap.',
      supabase: null,
      user: null,
    };
  }
}
