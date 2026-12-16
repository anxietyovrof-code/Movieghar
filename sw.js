/* Movieghar service worker — makes the app installable (PWA) and fast on repeat visits.
   Caches only same-origin app files (the app shell + local data). Videos, Archive.org
   and TMDb traffic always go to the network. Safe to delete: the site works without it. */
const CACHE = 'movieghar-v350'; /* COMPLAINT_FIX_V349 NBC_REFRESH_V348 PERF_SMOOTH_V347 CHATGPT_ANY_AI_V346 RECHECK_103_V345 CBC_DEAD_ID_V344 LIVE_REFRESH_V343 DEAD_VOD_REPLACE_V341 OWNER_ANY_AI_RULE_V340 AI_IMPORT_V339 OWNER_ADD_ANYTHING_V338 SUBTITLE_BELOW_PICTURE_V337 SUBTITLE_HIGHER_V336 SUBTITLE_BLACK_V335 NBC_REFRESH_V334 ALL_EPISODES_COMPLETE_V333 LIVE_FIX_V331 ADULT_PLAY_FIX_V330 ADULT_NEW_FIRST_V329 ADULT_LEGAL_SOURCES_V328 NBC_REFRESH_V326 NBC_REFRESH_V326 PROBLEM_FIX_V325 LIVE_TV_ONLY_V324 PERF_DEEP_V323 PERF_NO_HANG_V322 DOWNLOAD_QUALITY_V321 */
const CORE = [
  './',
  'index.html',
  'player.html',
  'css/app.css',
  'css/player.css',
  'css/finder.css', // v293: scoped finder styles for the embedded finder modal
  'js/app.js',
  'js/player.js',
  'js/site-meta.js',
  'manifest.webmanifest',
  // v293: the manifest icons live at the ROOT (icon-192.png etc.) — the
  // old icons/icon-*.png paths 404 on GitHub Pages (icons/ holds only
  // icon.svg there), so those two precache entries never cached.
  'icon-192.png',
  'icon-512.png',
  'icon-512-maskable.png',
  'icons/icon.svg', // v298 4K app icon 3840x3840 (premium gold double-ring, APK-matched)
  'data/status.json', // v293: cached copy is the offline fallback only — fetch is network-first below
  'data/mega-repo/repo.json',
  'data/mega-repo/plugins.json'
];

self.addEventListener('install', (e) => {
  // Cache each core file individually: one missing file must not fail the install.
  // v293: precache with {cache:'reload'} so the new worker's cache is filled
  // with genuinely fresh bytes, never a stale HTTP-cached copy.
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(CORE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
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
  /* PERF_DEEP_V323 PERF_NO_HANG_V322 DOWNLOAD_QUALITY_V321: true one-tap download for CORS file hosts
     (Wikimedia Commons). The page links to same-origin __mg_download;
     we stream the real file back with Content-Disposition attachment,
     so Chrome saves it into Downloads with system progress and no RAM
     buffering (works for 4K too). Only upload.wikimedia.org is proxied;
     anything else redirects to the direct file. Never cached. */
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
  if (url.origin !== self.location.origin) return; // external hosts: network only
  // v293: EVERYTHING same-origin is network-first with {cache:'no-cache'}.
  // Why: the old cache-first app shell meant a plain refresh served the OLD
  // shell from the old cache — the new version only appeared after the
  // worker-update + auto-reload chain ran, and any break in that chain left
  // the phone stuck on the old version until the tab was closed (reported
  // 2026-12-09 23:13: refresh did not show the telefilm move or v293).
  // {cache:'no-cache'} forces revalidation with the server (a cheap 304 when
  // nothing changed), so a plain refresh always shows the newest files.
  // The cache is only the offline fallback now — the site still works offline.
  // v293: data/feed.json is network-first. The catalog updates several times
  // a day via feed-only pushes (no version bump), so a cached copy would hide
  // new movies/series forever — refresh alone never helped. Fall back to the
  // cached copy only when the network fails (offline).
  // v293: data/status.json is network-first too — the Guide panel and the
  // Home status strip must show the fresh check, never a stale one.
  /* PERF_SMOOTH_V347: navigation + feed/status stay network-first (fresh
     catalog/version), but static shell assets (js/css/icons/manifest) are
     stale-while-revalidate — instant repeat visits on phone instead of
     re-downloading ~800KB app.js every open. A version bump changes CACHE,
     skipWaiting+claim+controllerchange reload brings the new shell. */
  const isFresh = e.request.mode === 'navigate' || /\/(data\/(feed|status)\.json|index\.html|sw\.js)$/.test(url.pathname);
  if (!isFresh) {
    e.respondWith(caches.match(e.request).then((hit) => {
      const net = fetch(e.request).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      }).catch(() => hit || Response.error());
      return hit || net;
    }));
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((hit) => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
