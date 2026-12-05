// US-13: Next.js otomatis menautkan manifest ini di <head> semua halaman
export default function manifest() {
  return {
    name: "Kulakno — Kulakan Patungan UMKM",
    short_name: "Kulakno",
    description: "Buying group bahan baku & kemasan UMKM dengan harga grosir patungan.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#047857",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
