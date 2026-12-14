# Movieghar Roadmap v300–v310 — 120 points (owner 2026-12-14)

Status key: ✅ live · 🟡 on-device/static version (no server) ·
🤖 free-AI hourly check. Player design frozen; two hosts separate.

1. System & Stability (1–10): health dashboard in Settings ✅,
   hourly health/bug-scan 🤖, broken-link/dead-ID repair 🤖,
   duplicate + data-integrity counts in dashboard ✅, backup/
   restore ✅, rollback guide + guarded writer 🤖.
2. Content (11–20): IMDb rating fill/verify 🤖, poster/year/
   episode/language/resolution/BD-playability/legality gates 🤖,
   duplicate detector ✅🤖, missing-episode reminder queue 🤖.
3. Player (21–35): design frozen ✅; smart resume, subtitle
   sync/size/color/background, audio tracks, auto-next, source
   switching, crash/error diagnostics, PiP, buffer/fast-start,
   smart quality ✅; auto skip-intro toggle (no UI change) 🟡;
   network indicator in dashboard ✅.
4. Search & Discovery (36–45): multi-language + voice search,
   actor/genre/language/industry/year filters, Hidden Gems,
   Similar, For You, Trending, Recently Added ✅.
5. UX (46–57): profiles Main/Family/Kids/Guest 🟡, Kids Mode ✅,
   watchlist/history/recently viewed ✅, backup/restore sync 🟡,
   home customize + favourite genre ✅, AMOLED, accessibility
   (bigger text, reduce motion, focus ring, aria-live) ✅.
6. Live TV (58–67): hourly channel health/auto-shift/replace 🤖,
   categories incl. Sports ✅, recent channels 🟡, error report
   via complaint box ✅, manual refresh = reopen tab 🟡.
7. Admin & Security (68–78): PIN + lockout + auto-lock, activity
   log, spam rate-limit, secret protection, security audit in
   dashboard ✅; server 2FA/accounts impossible on static
   hosting 🟡 (never claim otherwise).
8. AI & Automation (79–90): hourly discovery/verification/
   duplicate/broken-link/Live-TV monitoring, logs, quota guard,
   concurrency guard, rollback, approval = owner/Muse review 🤖.
9. SEO & Google (91–100): per-title deep-link meta/OG/schema,
   self-canonical both hosts, sitemaps/robots, Search Console
   verified ✅🤖; indexing date never promised.
10. Performance (101–110): fast start, light grid posters,
    lazy/async images, data-saver mode, offline PWA cache,
    install button, LCP/CLS Web Vitals in dashboard ✅.
11. QA (111–120): 103-point recheck hourly 🤖 + daily, this
    120-point checklist, both-host version consistency check 🤖,
    v310 stability = markers `ROADMAP_V300_V310` etc. in
    hourly bug-scan 🤖.

## v312 — remaining points, static alternatives (owner 2026-12-14)
Encrypted backup, sync code, per-profile watchlists, favourite
channels + refresh + uptime tries + network quality, trending by
country, director/writer search, countdown toast, playback
diagnostics, one-click recovery + snapshot, API/repo + SEO checks,
WebP posters, admin roles, local TOTP 2FA, AI approval + audit
export. Still impossible on static hosting: server accounts, true
cross-device sync, server-side 2FA/permissions.

## v313 — missing points round 2 (owner 2026-12-14)
Director/writer data filled verified via Wikidata (202 director,
87 writer; hourly director-fill, 1 SPARQL batch, 429 = stop),
per-title sitemap both hosts (8,312 URLs, az-maintain rebuilds
hourly), Skip Recap, 2FA gate before admin panel, encrypted sync
code, Live TV recent row + favourite pin + ok/fail uptime,
trending-by-country rating sort, Home hide/order, optional AVIF
proxy toggle, SEO duplicate + render test, indexing dashboard,
owner hold switch data/ai-control.json, legacy-poster guard fix
(run #65). Still impossible on static hosting: server accounts,
true cross-device auto-sync, server-side 2FA/permissions, Google
indexing date.
