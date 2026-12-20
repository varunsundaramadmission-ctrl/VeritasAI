const CACHE = 'veritasai-shell-v1';
const SHELL = ['/index.html', '/scanner.html', '/history.html', '/login.html', '/about.html', '/privacy.html', '/css/style.css', '/js/app.js', '/js/scanner.js', '/js/auth.js', '/assets/icon.svg'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.startsWith('/api/')) return; // never cache API or uploads
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
