// K-06/K-11/K-13: header keamanan dasar + CSP + batas unggah foto (US-29)
// K-01: alamat Supabase tidak lagi dikirim ke browser. Foto produk dilayani lewat /foto/* (rewrites di bawah).
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  // 'unsafe-eval' hanya di dev: React/Turbopack memakai eval() untuk debugging.
  // Di production React tidak memakainya, jadi CSP tetap ketat.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Foto kini berasal dari domain sendiri (/foto/*), jadi domain Supabase tidak perlu diizinkan lagi.
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: csp },
];

// K-08: halaman admin dan UMKM tidak boleh diindeks mesin pencari
const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  // Foto produk: /foto/produk/xxx.jpg diteruskan ke bucket publik produk-foto di Supabase Storage.
  async rewrites() {
    const base = process.env.SUPABASE_URL;
    return base
      ? [{ source: "/foto/:path*", destination: `${base}/storage/v1/object/public/produk-foto/:path*` }]
      : [];
  },
  async headers() {
    return [
      { source: "/:path*", headers },
      { source: "/admin/:path*", headers: noindex },
      { source: "/umkm/:path*", headers: noindex },
    ];
  },
};

export default nextConfig;
