// NeXus ZonE Radio - Service Worker v1.2.93
const CACHE_NAME = 'nexuszone-cache-v1.2.93';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './djs.json',
  './staff.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((asset) => cache.add(asset)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = req.url;
  if (
    !url.startsWith('http') ||
    url.includes('api.npoint.io') ||
    url.includes('r2.dev') ||
    url.includes('/stream') ||
    url.includes('streamerr.co') ||
    url.includes('itunes.apple.com') ||
    url.includes('flagcdn.com') ||
    url.includes('staff.js') ||
    url.includes('/djs/') ||
    url.includes('/staff/')
  ) {
    return;
  }

  if (url.includes('canciones.json')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' }).catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME)
            .then((cache) => cache.put(req, responseClone))
            .catch(() => {});
        }
        return networkResponse;
      })
      .catch(() => caches.match(req))
  );
});