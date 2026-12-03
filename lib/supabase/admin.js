import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { bacaKonfigurasiSupabase } from './publik';

export async function klienAdmin() {
  const { url, key } = bacaKonfigurasiSupabase();

  if (!url || !key) {
    throw new Error('Konfigurasi SUPABASE_URL atau SUPABASE_PUBLISHABLE_KEY belum diatur.');
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Aman diabaikan saat dipanggil dari Server Component read-only
        }
      },
    },
  });
}
