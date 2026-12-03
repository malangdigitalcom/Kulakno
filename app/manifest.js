export default function manifest() {
  return {
    name: 'Kulakno — Patungan Bahan Baku UMKM Malang Raya',
    short_name: 'Kulakno',
    description:
      'Katalog patungan bahan baku grosir untuk kafe, warkop, restoran, dan katering UMKM di Malang Raya.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F4F7FA',
    theme_color: '#103E68',
    lang: 'id',
    icons: [
      {
        src: '/icons/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
