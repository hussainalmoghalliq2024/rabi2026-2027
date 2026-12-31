// شقة الربيع — service worker: يجعل الموقع قابلاً للتثبيت ويفتح حتى بدون اتصال.
// الصفحة تُجلب من الشبكة أولاً (لتصلك آخر نسخة دائماً) ثم تُحفظ كنسخة احتياطية.
const V = 'rabi27-v2';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'mark-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('data.json')) return; // البيانات تأتي دائماً من الشبكة
  e.respondWith(fetch(r).then(res => {
    if (res && res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r).then(x => x || caches.match('index.html'))));
});
