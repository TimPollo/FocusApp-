const CACHE = 'focusframe-shell-v3';
const SHELL = ['./', './index.html', './styles.css', './app.js', './gym-plan.js', './gym-analysis.js', './gym-integration.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('focusframe-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url=new URL(event.request.url),scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  event.respondWith(fetch(event.request).then(response => {
    if(response.ok && (event.request.mode==='navigate'||url.pathname.match(/\.(?:html|css|js|webmanifest|png)$/))) {
      const cloned=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,cloned)));
    }
    return response;
  }).catch(()=>caches.match(event.request).then(resp=>resp||(event.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
