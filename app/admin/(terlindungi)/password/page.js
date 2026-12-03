import { wajibAdmin } from '../../../../lib/auth';
import { PasswordForm } from './PasswordForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Ganti Password Admin — Kulakno',
};

export default async function AdminPasswordPage() {
  const { wajibGanti } = await wajibAdmin({ izinkanPasswordSementara: true });

  return <PasswordForm wajibGanti={wajibGanti} />;
}
