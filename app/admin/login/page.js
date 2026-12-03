import Link from 'next/link';
import { redirect } from 'next/navigation';
import { klienAdmin } from '../../../lib/supabase/admin';
import { LoginForm } from './LoginForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Masuk Admin — Kulakno',
};

export default async function AdminLoginPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const pesanNotice =
    sp.pesan === 'sesi_berakhir'
      ? 'Sesi Anda berakhir. Silakan masuk lagi.'
      : sp.pesan === 'belum_siap'
        ? 'Layanan masuk admin belum aktif karena variabel lingkungan Supabase belum diisi.'
        : null;

  try {
    const supabase = await klienAdmin();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      if (user.user_metadata?.wajib_ganti_password) {
        redirect('/admin/password');
      }
      redirect('/admin');
    }
  } catch (err) {
    if (err?.digest && String(err.digest).startsWith('NEXT_REDIRECT')) {
      throw err;
    }
  }

  return (
    <div className="min-h-screen bg-kertas flex items-center justify-center p-4">
      <main className="w-full max-w-md space-y-5">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center min-h-[44px] px-3 text-sm font-bold text-primer-700 hover:underline"
          >
            Kembali ke Katalog
          </Link>
        </div>

        <LoginForm pesanNotice={pesanNotice} />
      </main>
    </div>
  );
}
