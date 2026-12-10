import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Tiga cookie sesi terpisah agar login Admin, UMKM, dan Supplier tidak tertukar
export const COOKIE_SESI = {
  admin: "sb-kulakno-admin",
  umkm: "sb-kulakno-umkm",
  supplier: "sb-kulakno-supplier",
};

export async function supabaseSesi(peran) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY belum diisi. Cek .env.local (lokal) atau Environment Variables (Vercel).",
    );
  }

  const store = await cookies();
  return createServerClient(url, key, {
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