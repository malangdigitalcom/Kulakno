import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const TERBUKA = ["/admin/login", "/umkm/login", "/umkm/daftar"];
const isDev = process.env.NODE_ENV !== "production";

// K-11: CSP dengan nonce per-request (tanpa 'unsafe-inline' di script-src)
function buatCsp(nonce) {
  return [
    "default-src 'self'",
    // 'unsafe-eval' hanya di dev: React/Turbopack memakai eval() untuk debugging.
    // 'self' sengaja tidak dipasang: diabaikan browser modern karena ada 'strict-dynamic'.
    `script-src 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

// K-02 (+US-55): /admin/* butuh sesi ADMIN, /umkm/* butuh sesi UMKM — dua cookie berbeda
export async function proxy(request) {
  const { pathname } = request.nextUrl;

  const nonce = btoa(crypto.randomUUID());
  const csp = buatCsp(nonce);
  // Header ini dibaca Next.js untuk memasang nonce ke script miliknya
  request.headers.set("x-nonce", nonce);
  request.headers.set("Content-Security-Policy", csp);
  const dengan = (res) => {
    res.headers.set("Content-Security-Policy", csp);
    return res;
  };

  const perluSesi = pathname.startsWith("/admin") || pathname.startsWith("/umkm");
  if (!perluSesi || TERBUKA.includes(pathname)) {
    return dengan(NextResponse.next({ request }));
  }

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
    return dengan(NextResponse.redirect(url));
  }
  return dengan(response);
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};