// GOJU-RYU Plateau – Service Worker
const CACHE_NAME = 'gojuryu-plateau-v1';
const ASSETS = [
  './',
  './index.html',
  './app.js',
  './manifest.json'
];

self.addEventListener('install', evt => {
  evt.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', evt => {
  evt.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', evt => {
  // Cache-first for same-origin, network-first for fonts/external
  if (evt.request.url.includes('fonts.googleapis') || evt.request.url.includes('fonts.gstatic')) {
    evt.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        cache.match(evt.request).then(cached =>
          cached || fetch(evt.request).then(resp => { cache.put(evt.request, resp.clone()); return resp; })
        )
      )
    );
  } else {
    evt.respondWith(
      caches.match(evt.request).then(cached =>
        cached || fetch(evt.request).catch(() => caches.match('./index.html'))
      )
    );
  }
});
