# Master Plan Stages 3-13 (v478, 2026-12-26)
Backup first; small additive layer only; player freeze held; no deletes.
- Stage 3 Performance/Cache: existing lazy/skeleton/cache/slow-net + NEW low-data mode (Save-Data/2G auto, poster downgrade, animation off), content-visibility, idle scheduling.
- Stage 4 Mobile/UI: existing premium dark/responsive + NEW focus-visible, reduced-motion, empty-state note.
- Stage 5 Player/Live TV: existing auto-next/PiP/speed/quality/lock/subtitle/resume (freeze, untouched) + NEW Live TV channel search.
- Stage 6 Security/Backup: existing CSP/XSS/RLS (Stage 4 audit v471), backup taken; Supabase admin check still needs owner login.
- Stage 7 Search: existing Bangla/English, typo/fuzzy, actor/director, genre/year/rating/dub/country filters, trending/recent/suggestions/voice.
- Stage 8 AI Importer: existing separate AI/manual importers, central duplicate guard, validation, import log (v472); free-AI hourly hunt unchanged.
- Stage 9 Profile/Watchlist: existing history/continue/watchlist/favourites/profiles (local; server sync needs backend/money).
- Stage 10 Admin: existing Admin dashboard counts/health/import reports; NEW local error log (MG_MASTER.errors()).
- Stage 11 Monitoring: existing 15m health/Live TV sweep, hourly free AI, daily recheck; NEW offline/online + update toast.
- Stage 12 APK: existing signed TWA v1.0.1 same site/database, PWA splash/back/fullscreen via web; native rebuild needs Android SDK (absent), assetlinks 404, phone install test pending.
- Stage 13 Final testing: syntax OK, both hosts verified after push; phone check pending. NOT all complete.
Remaining: metadata gaps, SEO/share bundle staged, Supabase owner-login check, EPG (no official guide source), multi-audio/external-player (source-limited), server accounts/push/comments (backend/money), custom domain (money), Google indexing.
