// Alp Tek service worker — çevrimdışı ve yavaş ağda hızlı açılış
const CACHE = 'alptek-__VERSION__';
const CORE = ['/', '/assets/app.js?v=__VERSION__', '/assets/tools.js?v=__VERSION__', '/assets/icon.svg', '/canli-saat/'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
const save = (req, r) => { if (r && r.ok && r.type === 'basic') { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)).catch(() => {}); } return r; };
self.addEventListener('fetch', (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return; // zaman API'leri asla önbelleğe alınmaz
  if (u.pathname.indexOf('/assets/') === 0) { // sürümlü dosyalar: önce önbellek
    e.respondWith(caches.open(CACHE).then((c) => c.match(req)).then((hit) => hit || fetch(req).then((r) => save(req, r)).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || Response.error()))));
    return;
  }
  // Sayfalar: ağ 2 sn içinde yetişmezse kayıtlı kopya
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => {
    const net = fetch(req).then((r) => save(req, r));
    if (!hit) return net.catch(() => (req.mode === 'navigate' ? caches.match('/') : null)).then((r) => r || Response.error());
    return new Promise((res) => { const t = setTimeout(() => res(hit), 2000); net.then((r) => { clearTimeout(t); res(r.status >= 500 ? hit : r); }, () => { clearTimeout(t); res(hit); }); });
  }));
});
