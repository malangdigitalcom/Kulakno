import { createClient } from "@supabase/supabase-js";

// Klien anon tanpa sesi: hanya membaca data publik yang diizinkan RLS (K-04)
export function supabasePublik() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
