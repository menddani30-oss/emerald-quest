const CACHE_NAME = 'emerald-quest-shell-v7';
const APP_SCOPE = self.registration.scope;
const CORE_ASSETS = [
  new URL('./', APP_SCOPE).href,
  new URL('index.html', APP_SCOPE).href,
  new URL('register-sw.js', APP_SCOPE).href,
  new URL('manifest.webmanifest', APP_SCOPE).href,
  new URL('emerald-icon.svg', APP_SCOPE).href,
  new URL('emerald-quest-banner.svg', APP_SCOPE).href,
  new URL('emerald-quest-banner.png', APP_SCOPE).href,
  new URL('icon-192.png', APP_SCOPE).href,
  new URL('icon-512.png', APP_SCOPE).href,
  new URL('icon-192-maskable.png', APP_SCOPE).href,
  new URL('icon-512-maskable.png', APP_SCOPE).href,
  new URL('apple-touch-icon.png', APP_SCOPE).href,
  new URL('forest-texture.jpg', APP_SCOPE).href,
  new URL('player-sprite.png', APP_SCOPE).href,
  new URL('player-idle.png', APP_SCOPE).href
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('emerald-quest-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== 'GET' || requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (!response.ok || response.type !== 'basic') return response;
        return caches.open(CACHE_NAME)
          .then((cache) => cache.put(request, response.clone()).catch(() => {}))
          .then(() => response);
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const appPage = await caches.match(new URL('index.html', APP_SCOPE).href);
          if (appPage) return appPage;
        }
        return Response.error();
      })
  );
});
