import { createClient } from "@supabase/supabase-js";

// Klien anon tanpa sesi: hanya membaca data publik yang diizinkan RLS (K-04)
export function supabasePublik() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY belum diisi. Cek .env.local (lokal) atau Environment Variables (Vercel).",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}