import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Dua cookie sesi terpisah agar login Admin dan UMKM tidak tertukar (US-55)
export const COOKIE_SESI = { admin: "sb-kulakno-admin", umkm: "sb-kulakno-umkm" };

export async function supabaseSesi(peran) {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookieOptions: { name: COOKIE_SESI[peran], path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // dipanggil dari Server Component: abaikan, middleware yang menyegarkan sesi
        }
      },
    },
  });
}
