// K-06/K-13: header keamanan dasar + batas unggah foto (US-29)
// K-11: Content-Security-Policy dipasang per-request (dengan nonce) di middleware.js
// K-01: alamat Supabase tidak lagi dikirim ke browser. Foto produk dilayani lewat /foto/* (rewrites di bawah).

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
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
      { source: "/supplier/:path*", headers: noindex },
    ];
  },
};

export default nextConfig;