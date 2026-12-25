# Stage 2 — Cache & Update System (v470, 2026-12-25)

## Audit findings (before)
- Version drift: APP_VERSION v468, service-worker cache v469, status v469, manifest v467.
- GitHub Pages serves sw.js/feed.json with Cache-Control max-age=600; Cloudflare must-revalidate. Both hosts byte-identical.
- Feed/status are network-first in the SW with a 1.2–1.5s cached-copy race on slow networks, then background refresh — new content can wait for the next load on very slow nets, but is never lost.
- Static JS/CSS are stale-while-revalidate; a new SW precaches fresh shell code, skipWaiting + clients.claim, page reloads once on controllerchange, update notice shows after reload.

## Fix (v470)
- All four versions aligned: APP_VERSION, SW cache, status, manifest = v470.
- SW registration uses updateViaCache:'none' so update checks bypass the HTTP cache.
- Long-open tab/PWA re-checks for a SW update when it becomes visible again (throttled to 15 min).
- status.json (tiny) is no longer reused from the old cache on version bumps; it is always fetched fresh. Feed reuse kept for mobile-data savings; fetch stays network-first.

## Test
- node --check on js/app.js and sw.js; JSON validity; both hosts verified byte-identical after deploy.
