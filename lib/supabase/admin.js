import "server-only"; // build gagal bila file ini ikut ke browser (K-01)
import { createClient } from "@supabase/supabase-js";

export function supabaseAdmin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
