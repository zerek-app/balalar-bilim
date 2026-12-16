const scope = new URL(self.registration.scope);
const cachePrefix = 'islam-bilimi-' + scope.pathname + '-';
const cacheName = cachePrefix + '610e8c6036f34dd2';
const home = new URL('index.html', scope).href;
const appFiles = [
  home,
  new URL('manifest.webmanifest', scope).href,
  new URL('icons/icon-192.png', scope).href,
  new URL('icons/icon-512.png', scope).href,
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(appFiles.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const obsolete = (await caches.keys()).filter(name => name.startsWith(cachePrefix) && name !== cacheName);
    await Promise.all(obsolete.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function serveFromCache(url, request) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(url);
  return cached || fetch(request);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;

  if (request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === new URL(home).pathname)) {
    event.respondWith(serveFromCache(home, request));
  } else if (appFiles.includes(url.href)) {
    event.respondWith(serveFromCache(url.href, request));
  }
});
