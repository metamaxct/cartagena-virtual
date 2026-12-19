// Bump this value whenever the shell or its install-time assets change.
const CACHE = 'cartagena-virtual-v16';
const SCOPE_URL = new URL(self.registration.scope);
const SHELL = ['index.html', 'src/explore.css', 'src/welcome.css', 'src/cinematic.css', 'src/challenges.css', 'src/tourist-map.css', 'src/visits.css', 'src/hud.css', 'manifest.webmanifest', 'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map((file) => new URL(file, SCOPE_URL)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('cartagena-virtual-') && name !== CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

function mayCache(request, url) {
  if (request.method !== 'GET' || request.headers.has('range')) return false;
  if (url.origin !== SCOPE_URL.origin || !url.pathname.startsWith(SCOPE_URL.pathname)) return false;
  if (url.pathname.includes('/tools/') || request.referrer.includes('/tools/')) return false;
  return true;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (!mayCache(request, url)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE).catch(() => null);
    try {
      let response = await fetch(request);
      // En un primer arranque no hay copia local. Un 503 en un solo módulo
      // invalida toda la importación, así que reintentamos antes de entregarlo.
      if ([502, 503, 504].includes(response.status) && url.pathname.endsWith('.js')) {
        await new Promise(resolve => setTimeout(resolve, 650));
        response = await fetch(request, {cache:'reload'});
      }
      if (response.status >= 500) {
        const cached = await cache?.match(request).catch(() => null);
        if (cached) return cached;
      }
      // Cache writes must never hold up a successful page/module response.
      if (cache && response.ok && response.type === 'basic') cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      const cached = await cache?.match(request).catch(() => null);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const shell = await cache?.match(new URL('index.html', SCOPE_URL)).catch(() => null);
        if (shell) return shell;
      }
      throw error;
    }
  })());
});
