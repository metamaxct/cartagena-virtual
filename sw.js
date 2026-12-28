// Bump this value whenever the shell or its install-time assets change.
const CACHE = 'cartagena-virtual-v62';
const MODEL_CACHE='cv-models-v52';
const SCOPE_URL = new URL(self.registration.scope);
const SHELL = ['index.html', 'src/explore.css', 'src/welcome.css', 'src/portal.css', 'src/cinematic.css', 'src/challenges.css', 'src/tourist-map.css', 'src/visits.css', 'src/hud.css', 'manifest.webmanifest', 'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png'];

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
  if(request.headers.has('X-CV-Pack'))return;
  const model=url.href.startsWith(SCOPE_URL.href+'assets/dioramas/');
  const viewer=url.href.startsWith(SCOPE_URL.href)&&/\/(?:miniatura|diorama)\.html$|\/src\/(?:diorama\/|miniatura\.|mini-links\.)|\/vendor\/three.module.js$/.test(url.pathname);
  // Los reproductores de audio solicitan intervalos incluso sin conexión.
  if(url.origin===SCOPE_URL.origin && url.href.startsWith(SCOPE_URL.href+'assets/') &&
     (model||(/\/(cronicas|time-tour|history)\//.test(url.pathname) && /\.(mp3|webp|jpg)$/i.test(url.pathname))) && request.method==='GET'){
    event.respondWith((async()=>{
      const saved=await caches.match(url.href,{cacheName:model?MODEL_CACHE:'cv-films-v1'}).catch(()=>null);
      if(saved){
        const range=request.headers.get('range');
        if(!range)return saved;
        const m=/^bytes=(\d+)-(\d*)$/.exec(range);
        if(m){
          const blob=await saved.blob(),start=Number(m[1]),end=m[2]?Math.min(+m[2],blob.size-1):blob.size-1;
          if(!Number.isSafeInteger(start)||start<0||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
          return new Response(blob.slice(start,end+1),{status:206,headers:{
            'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Accept-Ranges':'bytes',
            'Content-Length':String(end-start+1),'Content-Type':blob.type}});
        }
      }
      return network();
    })());
    return;
  }
  if (!mayCache(request, url)) return;
  if(viewer){
    event.respondWith((async()=>await caches.match(url.href,{cacheName:MODEL_CACHE,ignoreSearch:true}).catch(()=>null)||network())());
    return;
  }
  event.respondWith(network());
  async function network(){
    if(!mayCache(request,url))return fetch(request);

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
      const walk = await caches.open('cv-walk-v1').then(c=>c.match(request,{ignoreSearch:true})).catch(()=>null);
      if(walk)return walk;
      if (request.mode === 'navigate') {
        const shell = await cache?.match(new URL('index.html', SCOPE_URL)).catch(() => null);
        if (shell) return shell;
      }
      throw error;
    }
  }
});
