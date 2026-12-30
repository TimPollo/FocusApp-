const CACHE = 'focusframe-gold-v12';
const SHELL = ['./', './index.html', './styles.css?v=12', './app.js?v=12', './gym-plan.js?v=12', './gym-analysis.js?v=12', './gym-integration.js?v=12', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith('focusframe-shell-') || key.startsWith('focusframe-gold-')) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url=new URL(event.request.url),scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  event.respondWith(fetch(event.request,{cache:'no-cache'}).then(response => {
    if(response.ok && (event.request.mode==='navigate'||url.pathname.match(/\.(?:html|css|js|webmanifest|png)$/))) {
      const cloned=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,cloned)));
    }
    return response;
  }).catch(()=>caches.match(event.request).then(resp=>resp||(event.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
