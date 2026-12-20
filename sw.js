const CACHE_NAME = 'hwpx-viewer-pwa-v5.1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Handle Web Share Target POST (공유 메뉴로 HWPX 파일 전달)
  if (event.request.method === 'POST' && url.searchParams.get('shared') === '1') {
    event.respondWith((async () => {
      try {
        const formData = await event.request.formData();
        const file = formData.get('hwpxfile');
        if (file) {
          const cache = await caches.open('hwpx-shared-temp');
          await cache.put('/shared-file', new Response(file, {
            headers: { 'X-File-Name': encodeURIComponent(file.name || 'shared.hwpx') }
          }));
        }
      } catch (_) {}
      return Response.redirect('./index.html?openShared=1', 303);
    })());
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.status === 200 && event.request.method === 'GET') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
