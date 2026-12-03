const CACHE_NAME = 'kulakno-static-v1';
const OFFLINE_URL = '/offline';

const PRECACHE_ASSETS = [
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/icon.svg',
  '/icons/pwa-192x192.png',
  '/icons/pwa-512x512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Jangan pernah cache rute admin, api, atau respons RSC Next.js yang berisi harga/kuota
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/admin') ||
    url.searchParams.has('_rsc')
  ) {
    return;
  }

  // Navigasi: jaringan lebih dulu, jatuh ke /offline saat koneksi putus
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cachedOffline = await caches.match(OFFLINE_URL);
        if (cachedOffline) return cachedOffline;
        return new Response(
          '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tidak ada koneksi — Kulakno</title></head><body style="font-family:system-ui,sans-serif;background:#F4F7FA;color:#1E293B;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;margin:0;"><main style="background:#fff;border:1px solid #CBD5E1;border-radius:12px;padding:24px;max-width:400px;text-align:center;"><h1 style="color:#103E68;font-size:20px;margin:0 0 8px;">Tidak ada koneksi</h1><p style="color:#475569;font-size:15px;line-height:1.5;margin:0 0 16px;">Periksa koneksi internet Anda, lalu muat ulang halaman untuk melihat harga dan sisa kuota terbaru.</p><button onclick="location.reload()" style="background:#103E68;color:#fff;border:0;border-radius:10px;padding:12px 20px;font-weight:700;cursor:pointer;">Muat ulang</button></main></body></html>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }
        );
      })
    );
    return;
  }

  // Hanya cache aset statis PWA
  if (
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/icon.svg' ||
    url.pathname === '/apple-touch-icon.png' ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        });
      })
    );
  }
});
