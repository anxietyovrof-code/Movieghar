# MOVIEGHAR — COMPLETE A TO Z UPGRADE ROADMAP
Owner: Ovro Ahmed. Supplied 2026-12-21. Marker ROADMAP_AZ_PHASE12_V435.

## মূল নির্দেশনা (hard rules)
- কোনো Movie/Series/Natok/Episode/User Data/গুরুত্বপূর্ণ ফিচার ডিলিট নয়।
- ছোট Stage, প্রতিটির আগে Backup, পরে Test + Test Report।
- ডিজাইন/ডেটা/Player অকারণে বদল নয়; Player core frozen (v209)।
- Stability, Security, Performance সর্বোচ্চ অগ্রাধিকার।
- অসম্পূর্ণ Stage রেখে পরের Stage নয়।
- কোনো API Secret/Admin Credential Frontend-এ নয়।
- GitHub ও Cloudflare একই Version।
- Duplicate Prevention ছাড়া Import নয়।
- অপ্রয়োজনীয় Feature দিয়ে Website ভারী নয়।
- Visitor login wall কখনো নয় (Ovro rule); account শুধু optional/safe হলে, server account-এর জন্য backend লাগবে — static site-এ fake claim নয়।

## ২০ Section
1. Modern UI/UX — premium, responsive, dark/light, animation, skeleton, 404, typography, BN/EN.
2. Homepage — featured slider, trending/popular/recent/most watched/top rated/latest series/natok, continue watching, recommended, genre sections, View All.
3. Advanced Search — kind-wise, BN/EN, partial, autocomplete, history, suggestions, actor/director, genre/year/country/language/Hindi-dub filters, sorting.
4. Details — poster/backdrop, synopsis, year, verified IMDb, genre/country/language/runtime, cast/crew/director, trailer, related/similar, seasons/episodes, subtitle/audio info.
5. Player — multi-server/switching, auto+manual quality, fullscreen/landscape, speed, subtitle/audio track, PiP, resume, auto-next, skip intro/recap, error/network recovery, loading, broken-link report, source health. (Player frozen: bug-fix only, owner-asked.)
6. User Account — registration/login/Google if safe, profile, watchlist/favorites/history/continue, recommendations, multi-device sync, password reset, session. (Needs backend; no visitor wall.)
7. AI Recommendation — history/genre/similar/personalized/Hindi-dub suggestions, AI + natural-language search, duplicate detection, metadata verification, classification, provider failover, quota monitoring, human verification on AI error.
8. Automatic Content Update — scheduled+manual, multi-provider, metadata/episode/new-release detection, duplicate prevention, existing protection, broken-link, poster/metadata update, history, retry, notification, backup, rollback, AI/manual importer আলাদা।
9. Database & Protection — Supabase optimization/indexing (if adopted), validation, duplicate-ID prevention, unique ID, backup/restore, integrity, error logging, migration safety, data preservation, feed/status sync.
10. Admin Dashboard — secure login, RBAC, add/edit/delete with confirmation, bulk import/export, approval, series/episode management, broken-link/duplicate review, user management, analytics, auto-update + AI status, health, activity logs, backup controls.
11. Performance — fast first load, lazy load, image compression/WebP/AVIF, CDN, code splitting, minification, caching, SW optimization, feed preload, fewer requests, slow-net, memory/battery, no needless background work.
12. Security — HTTPS, CSP, secure auth, admin API protection, input validation, XSS/CSRF, rate limiting, session, API-key protection, no frontend secrets, dependency + DB permission audit, automated checks.
13. PWA & APK — installable PWA, APK same DB/account, deep linking, splash/icon, offline page, push (permission), Android back, fullscreen player, update notification, signing/version.
14. Notification — new movie/episode/natok/watchlist/continue/admin announcement, preferences, push permission, history.
15. Social — rating/reviews/comments/like/share/copy link/report broken/incorrect, guidelines, spam protection, moderation.
16. Language & Subtitle — BN/EN interface, Hindi-dub category, multi-audio info, subtitle availability/filter/sync/file where allowed.
17. Analytics — totals, users, most viewed, popular search, player/broken-link stats, load/API time, auto-update success, error/uptime monitoring.
18. Accessibility — keyboard, screen reader, ARIA, contrast, font sizes, reduced motion, accessible player, touch-friendly.
19. SEO & Identity — unique titles, meta, OG, sharing preview, sitemap, robots, canonical, structured data, favicon, branding, custom domain.
20. Final QA — Android Chrome/desktop/screen sizes/slow net/search/login/admin/playback/Live TV/DB sync/PWA/APK/security/backup-restore/auto-update testing.

## Phase priority
Phase 1 Stability/Backup/Security. Phase 2 Feed Integrity/Duplicate Prevention.
Phase 3 Mobile UI/UX/Performance. Phase 4 Player/Playback Reliability.
Phase 5 Search/Discovery. Phase 6 Account/Personalization.
Phase 7 AI Recommendation/Automation. Phase 8 Admin/Analytics.
Phase 9 PWA/APK. Phase 10 Final Testing/Production Release.

## Status log
- 2026-12-21 v435: Phase 1-2 audit done (see FREE_AI_GUIDE chapter DB). Feed 5,790 titles at audit, duplicate YouTube IDs 0, episode duplicate IDs 0, missing name/kind 0, CSP present, no frontend secret pattern, security metas added. Next: Phase 3 queued.

- 2026-12-21 v436: Phase 3-4 done (guide chapter DC). Next: Phase 5 queued.

- 2026-12-21 v437: Phase 5-6 done (guide chapter DD). Next: Phase 7-8 done v438; Phase 9 queued.

- 2026-12-21 v439: Phase 9-10 done (guide chapter DF). PWA manifest/icons/SW/install/offline verified, signed APK v1.0.1 preserved with keystore, Final QA A-to-Z passed (feed 5,802 titles, 27,363 episodes, duplicate YouTube IDs 0, missing name/kind 0, both hosts 200 same version). Roadmap 10 phases complete within static limits. Honest remaining gaps (backend needed, not faked): server accounts, multi-device sync, push notifications, comments/reviews, true server analytics; Google indexing pending; custom domain when money. Player frozen, nothing deleted.
