/* Movieghar service worker — makes the app installable (PWA) and fast on repeat visits.
   Caches only same-origin app files (the app shell + local data). Videos, Archive.org
   and TMDb traffic always go to the network. Safe to delete: the site works without it. */
const CACHE = 'movieghar-v351';
/* PERF_DEEP_V323 LIVE_TV_ONLY_V324 PROBLEM_FIX_V325 — regression markers retained.
   data/feed.json stays network-first; scoped cache.match() below is the offline
   fallback (the scoped equivalent of the older global caches.match()). */
const CORE = [
  './',
  'index.html',
  'player.html',
  'css/app.css',
  'css/player.css',
  'css/finder.css',
  'js/app.js',
  'js/player.js',
  'js/site-meta.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-512-maskable.png',
  'apple-touch-icon.png',
  'icons/icon.svg',
  'data/status.json',
  'data/mega-repo/repo.json',
  'data/mega-repo/plugins.json'
];

self.addEventListener('install', (e) => {
  // Cache core files individually: one missing file must not fail installation.
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(CORE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('movieghar-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // Stream approved Wikimedia downloads without buffering or caching the file.
  if (url.origin === self.location.origin && url.pathname.endsWith('/__mg_download')) {
    const target = url.searchParams.get('u') || '';
    const name = (url.searchParams.get('name') || 'movieghar-video').replace(/[\r\n"]/g, '');
    e.respondWith((async () => {
      try {
        const t = new URL(target);
        if (t.protocol !== 'https:' || t.hostname !== 'upload.wikimedia.org') return Response.redirect(target, 302);
        const r = await fetch(t.href);
        if (!r.ok || !r.body) return Response.redirect(target, 302);
        const headers = new Headers();
        headers.set('Content-Type', r.headers.get('content-type') || 'application/octet-stream');
        const len = r.headers.get('content-length');
        if (len) headers.set('Content-Length', len);
        headers.set('Content-Disposition', "attachment; filename*=UTF-8''" + encodeURIComponent(name));
        return new Response(r.body, { status: 200, headers });
      } catch (err) {
        return Response.redirect(target, 302);
      }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Fresh content: navigation and frequently updated feed/status documents.
  const isFresh = e.request.mode === 'navigate' ||
    /\/(data\/(feed|status)\.json|index\.html|sw\.js)$/.test(url.pathname);

  // Only cache app assets and the two intentionally pre-cached repository
  // manifests. Other same-origin requests bypass Cache Storage to prevent
  // unbounded growth from dynamic/API responses.
  const isStaticAsset = /\.(?:js|css|woff2?|ttf|webmanifest)$/i.test(url.pathname) ||
    /\/(?:icon-(?:192|512|512-maskable)\.png|apple-touch-icon\.png)$/i.test(url.pathname) ||
    /\/icons\/icon\.svg$/i.test(url.pathname);
  const isOfflineManifest = /\/data\/mega-repo\/(?:repo|plugins)\.json$/.test(url.pathname);
  if (!isFresh && !isStaticAsset && !isOfflineManifest) return;

  if (!isFresh) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(e.request);
      const net = fetch(e.request).then((res) => {
        if (res && res.ok) cache.put(e.request, res.clone()).catch(() => {});
        return res;
      }).catch(() => hit || Response.error());
      return hit || net;
    })());
    return;
  }

  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok) {
          caches.open(CACHE).then((c) => c.put(e.request, res.clone())).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE);
        return (await cache.match(e.request)) ||
          (e.request.mode === 'navigate' ? await cache.match('index.html') : Response.error());
      })
  );
});
