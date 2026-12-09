/* Cinema Ghor service worker — makes the app installable (PWA) and fast on repeat visits.
   Caches only same-origin app files (the app shell + local data). Videos, Archive.org
   and TMDb traffic always go to the network. Safe to delete: the site works without it. */
const CACHE = 'cinemaghar-v197';
const CORE = [
  './',
  'index.html',
  'player.html',
  'css/app.css',
  'css/player.css',
  'css/finder.css', // v185: scoped finder styles for the embedded finder modal
  'js/app.js',
  'js/player.js',
  'manifest.webmanifest',
  // v69: the manifest icons live at the ROOT (icon-192.png etc.) — the
  // old icons/icon-*.png paths 404 on GitHub Pages (icons/ holds only
  // icon.svg there), so those two precache entries never cached.
  'icon-192.png',
  'icon-512.png',
  'icon-512-maskable.png',
  'data/feed.json',
  'data/status.json', // v155: cached copy is the offline fallback only — fetch is network-first below
  'data/mega-repo/repo.json',
  'data/mega-repo/plugins.json'
];

self.addEventListener('install', (e) => {
  // Cache each core file individually: one missing file must not fail the install.
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // external hosts: network only
  // v141: data/feed.json is network-first. The catalog updates several times
  // a day via feed-only pushes (no version bump), so a cached copy would hide
  // new movies/series forever — refresh alone never helped. Fall back to the
  // cached copy only when the network fails (offline).
  // v155: data/status.json is network-first too — the Guide panel and the
  // Home status strip must show the fresh check, never a stale one.
  if (url.pathname.endsWith('data/feed.json') || url.pathname.endsWith('data/status.json')) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => {
      if (hit) return hit;
      return fetch(e.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => caches.match('index.html'));
    })
  );
});
