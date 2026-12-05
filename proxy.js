import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const TERBUKA = ["/admin/login", "/umkm/login", "/umkm/daftar"];

// K-02 (+US-55): /admin/* butuh sesi ADMIN, /umkm/* butuh sesi UMKM — dua cookie berbeda
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  if (TERBUKA.includes(pathname)) return NextResponse.next();
  const isAdmin = pathname.startsWith("/admin");
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions: { name: isAdmin ? "sb-kulakno-admin" : "sb-kulakno-umkm" },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  const { data: { user } } = await supabase.auth.getUser();
  const ok = isAdmin ? user && user.app_metadata?.role === "admin" : !!user;
  if (!ok) {
    const url = request.nextUrl.clone();
    url.pathname = isAdmin ? "/admin/login" : "/umkm/login";
    url.search = isAdmin ? "" : `?next=${encodeURIComponent(pathname + request.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = { matcher: ["/admin/:path*", "/umkm/:path*"] };