// Lets Band Picker install as an app and open offline.
// Always tries the network first, so updates you upload to GitHub show up right away.
const CACHE = 'band-picker-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const req = e.request;
  // Only this site's own files; GitHub API calls go straight to the network.
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const key = req.url.split('?')[0];
  e.respondWith(
    fetch(req, { cache: 'no-cache' })   // always check GitHub for a newer copy
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
        return res;
      })
      .catch(() => caches.match(key))
  );
});
