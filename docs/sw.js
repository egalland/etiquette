// Seuls les fichiers publics de cet atelier sont mis en cache. Pas de PDF personnalisé.
'use strict';
const base = self.registration.scope;
const prefix = 'etiquette:' + base + ':';
const release = prefix + '5';
const urls = [
  'index.html', 'atelier.css', 'atelier.js', 'collections.js', 'impression.js',
  'assets/catalogue.js', 'assets/vendor/pdf-lib.min.js',
  'assets/illustrations.pdf', 'assets/sommet.svg',
  'assets/fonts/fraunces.ttf', 'assets/fonts/outfit-700.ttf',
  'assets/fonts/dm-sans-latin-500-normal.ttf', 'assets/fonts/dm-sans-latin-700-normal.ttf',
  ...Array.from({ length: 36 }, (_, i) => 'assets/row' + String(i).padStart(2, '0') + '.jpg')
].map(path => new URL(path, base).href);
const known = new Set(urls);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(release);
    await cache.addAll(urls.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(name => name.startsWith(prefix) && name !== release)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') url.search = '';
  const key = url.href === base ? new URL('index.html', base).href : url.href;
  if (!known.has(key)) return;
  event.respondWith((async () => {
    const cached = await caches.match(key, { cacheName: release });
    return cached || fetch(request);
  })());
});
