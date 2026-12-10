import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const TERBUKA = [
  "/admin/login",
  "/umkm/login",
  "/umkm/daftar",
  "/supplier/login",
  "/supplier/daftar",
];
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

// K-02 (+US-55): /admin/* butuh sesi ADMIN, /umkm/* butuh sesi UMKM, /supplier/* butuh sesi SUPPLIER — tiga cookie terpisah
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

  const isAdmin = pathname.startsWith("/admin");
  const isSupplier = pathname.startsWith("/supplier");
  const isUmkm = pathname.startsWith("/umkm");
  const perluSesi = isAdmin || isSupplier || isUmkm;

  if (!perluSesi || TERBUKA.includes(pathname)) {
    return dengan(NextResponse.next({ request }));
  }

  const cookieName = isAdmin
    ? "sb-kulakno-admin"
    : isSupplier
      ? "sb-kulakno-supplier"
      : "sb-kulakno-umkm";

  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions: { name: cookieName },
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
  const role = user?.app_metadata?.role;
  const ok = isAdmin
    ? Boolean(user && role === "admin")
    : isSupplier
      ? Boolean(user && role === "supplier")
      : Boolean(user && role !== "admin" && role !== "supplier");

  if (!ok) {
    const url = request.nextUrl.clone();
    url.pathname = isAdmin ? "/admin/login" : isSupplier ? "/supplier/login" : "/umkm/login";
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
