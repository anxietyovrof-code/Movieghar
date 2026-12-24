# Stage 5 — Performance & Mobile (v456, 2026-12-24)

## Measured (live, before)
- data/feed.json 4,105,802 B (gzip 663,320), 5,977 titles
- js/app.js 927,320 B (gzip 275,734); js/player.js 60,981; js/site-meta.js 392
- index.html 71,181 (gzip 18,005); css/app.css 70,404 (gzip 18,921); css/finder.css 11,282; sw.js 8,448
- GitHub Pages feed Cache-Control max-age=600 + ETag; Cloudflare max-age=0 must-revalidate + ETag
- Already in place: poster loading=lazy + decoding=async everywhere, hero fetchpriority=high,
  defer scripts, feed preload (crossorigin), content-visibility, IntersectionObserver,
  error log (mgErrorLog, last 50) + unhandledrejection, LCP/CLS vitals stored locally,
  hero timer paused when hidden, player timers self-clear when modal closed,
  SW network-first feed/status with 1.2-1.5s cache race (slow network never hangs),
  stale-while-revalidate static assets, old caches deleted on activate, skipWaiting+clients.claim.

## Fixed in v456
1. SW install no longer re-downloads feed.json (4.1MB) + icons + mega-repo on every
   version bump: copies them from the previous cache; fetch handler still refreshes
   feed/status network-first. App shell code still reloads fresh.
2. Touch targets >=44px on coarse pointers (tabs, pills, topbar/search icons; player untouched).
3. body min-height 100dvh (mobile address-bar jump fix), 100vh fallback.
4. Cloudflare _headers: icons immutable 30d cache.

## Gaps / not done
- app.js 927KB single file: splitting risks breakage; gzip 276KB acceptable for now.
- Google Fonts 4 families render-blocking stylesheet (display=swap, text not blocked).
- GitHub Pages cannot set cache headers (Cloudflare only).
- Real-device low-end test pending Ovro phone confirmation.
