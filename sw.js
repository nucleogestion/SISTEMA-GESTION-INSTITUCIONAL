/* DCFyCCCO · service worker: la app abre rápido y sin internet.
   Al publicar una versión nueva, cambiá VERSION para que todos la reciban. */
const VERSION = 'dcfyccco-1.0.2';
const BASE = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png',
              './icono-maskable-192.png', './icono-maskable-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('supabase.co')) return;          // los datos siempre van a la nube
  if (r.mode === 'navigate') {                              // la página: primero internet, si no hay, la guardada
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(k => k.put('./index.html', c)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok && (u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) {
      const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c));
    }
    return res;
  })));
});
