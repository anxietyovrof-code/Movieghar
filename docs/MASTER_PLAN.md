# MOVIEGHAR — Modern Website Upgrade Master Plan (staged, truthful)

Owner plan 2026-12-17. Rule: audit first, staged small steps, preserve all
working features + player freeze, no demo/fake buttons, backup + test before
every push, truthful remaining list. Markers MASTER_PLAN_STAGE1_V363, MASTER_PLAN_STAGE2_V364,
MASTER_PLAN_STAGE3_V365,
MASTER_PLAN_STAGE4_V366,
MASTER_PLAN_STAGE5_V367,
MASTER_PLAN_STAGE6_V368,
MASTER_PLAN_STAGE7_V369,
MASTER_PLAN_STAGE17_V379.

## Stage 1 done (v363, 2026-12-17)
- Search history chips (localStorage, click-to-search, clear button)
- Offline/online notice (saved-page message)
- Terms notice beside Privacy in guide panel
- This point-by-point account + free-AI guide ch. AV + bug-scan marker
- Backup of v362 files kept before edit; JS syntax checked

## Stage 2 done (v364, 2026-12-17)
- Maintenance mode: owner switch data/ai-control.json maintenanceMode +
  message; visitor overlay, Admin bypass button (session only)
- Analytics export button beside view stats (downloads real loaded stats)
- Stronger keyboard focus outline (3px gold) all controls
- Radio checked: no verified official BD stream with clear reuse terms
  found this stage — not faked; EPG still needs real programme data

## Stage 3 done (v365, 2026-12-17)
- Top Rated Home row (§2): verified rating field only, 7.5+, best first,
  no repeats vs Recently/Downloadable, 18+ excluded, Home-only
- Report broken link button on every non-adult detail (§13): opens the
  real complaint box prefilled (category notPlaying + title/year)
- Poster/channel/detail image alt text with title+year (§14/15),
  search-result count aria-live region, search input aria-label,
  duplicate <main> id fixed, hero image fetchpriority=high (§9)
- Free-AI guide ch. AX + bug-scan marker MASTER_PLAN_STAGE3_V365

## Stage 4 done (v366, 2026-12-17)
- Public watchlist sharing (§13): Settings share-link button encodes
  watchlist keys (?wl=); opening imports matching titles, URL cleaned
- Like/dislike on detail (§13): real local preference (cg_likes), toggle,
  aria-pressed; not presented as server votes
- Free-AI guide ch. AY + bug-scan marker MASTER_PLAN_STAGE4_V366

## Stage 5 done (v367, 2026-12-17)
- Natural-language smart search (§6/§3): plain sentences in Bangla or
  English ("2024 hindi dubbed action movie", "বাংলা ডাবড সিরিজ",
  "imdb 8+ thriller", "সেরা কমেডি মুভি") parse into real
  year/genre/language/kind/industry/country/rating constraints over
  verified feed fields; leftover words keep title/actor fuzzy search;
  no cue words = old search untouched. Example chips under search box.
- Free-AI guide ch. AZ + bug-scan marker MASTER_PLAN_STAGE5_V367

## Stage 6 done (v368, 2026-12-17)
- My rating & review note on detail (§13): 1–5 stars (tap again to
  clear) + up to 500-char note, saved on this device only
  (localStorage cg_myReviews), shown again on reopen, Clear button;
  18+/Live TV excluded. Honest label: not public/server reviews —
  those still need a server + moderation (remaining F).
- Free-AI guide ch. BA + bug-scan marker MASTER_PLAN_STAGE6_V368

## Stage 7 done (v369, 2026-12-17)
- Storage/cookie notice (§11): honest banner — no tracking cookies,
  watchlist/history/settings stay on this device, no login/mail wall
  for visitors; OK dismisses permanently on that device.
- App-update notice (§10): after a service-worker update reload, a
  one-time "site updated" notice shows.
- Free-AI guide ch. BB + bug-scan marker MASTER_PLAN_STAGE7_V369

## Stage 8 done (v370, 2026-12-17)
- TV-remote / keyboard spatial navigation (§17/§15): arrow keys move
  focus between visible cards/controls; typing fields and the open
  player keep their own arrow behaviour; Enter/Space opens the card.
- Free-AI guide ch. BC + bug-scan marker MASTER_PLAN_STAGE8_V370

## Stage 9 done (v371, 2026-12-17)
- See All on every Home row (§2): Recently Added (newest sort),
  Downloadable (real downloadable-only filter, file-backed only),
  Top Rated (rating sort), Hidden Gems (year sort) — full real lists
  in the grid, no fake rows.
- Free-AI guide ch. BD + bug-scan marker MASTER_PLAN_STAGE9_V371

## Stage 10 done (v372, 2026-12-17)
- Favorite Live TV channels (§8): star on channel card, saved on
  device (cg_favChannels), favorites first + ⭐ chip; no login.
- APP_VERSION aligned v370->v372 (sw was v371).
- Free-AI guide ch. BE + bug-scan marker MASTER_PLAN_STAGE10_V372

## Stage 11 done (v373, 2026-12-17)
- My Stats (§17/§12): Settings button shows real on-device counts —
  watchlist, favorites, history, continue watching, likes/dislikes,
  my reviews, favorite/recent channels. No server/fake numbers.
- Free-AI guide ch. BF + bug-scan marker MASTER_PLAN_STAGE11_V373

## Stage 12 done (v374, 2026-12-17)

- New-since-last-visit notice (§17): return visits count real non-adult
  titles not in this device's last-seen set and toast the number;
  first visit only seeds. No server/push/login — honest local version.

- Free-AI guide ch. BG + bug-scan marker MASTER_PLAN_STAGE12_V374

## Stage 13 done (v375, 2026-12-17)
- Most Popular Home row (§2): real Abacus per-title view counts,
  bounded candidates, 6h local cache, shows only with >=3 viewed
  titles; 18+ excluded, Home-only, no login/mail.
- Free-AI guide ch. BH + bug-scan marker MASTER_PLAN_STAGE13_V375
  (stage11/12 markers also added to bug-scan lists).

## Already existed before this plan (verified in audit)
1 UI/UX: responsive, AMOLED dark, themes, skeleton, glass, touch effects,
  one-hand mobile. Light mode: theme exists in settings (verify on phone).
2 Home: hero (Movies tab), Trending, Recently Added (all new first),
  Continue Watching, Recommended/For You, Top/Hidden Gems, genre/country
  rows, See All. Upcoming: only if real data exists — no fake row.
3 Search: instant, voice any-language, Bangla/English, fuzzy spelling,
  actor/director/genre, suggestions, advanced filters year/country/
  language/rating. Search history added v363.
4 Player (FROZEN v209 appearance): HLS, auto quality 720p→1080p, subtitles
  Bangla/English below picture, speed, PiP, fullscreen/landscape, resume,
  skip intro/recap, next episode, cast where supported. DASH: not used
  (no DASH sources; adding unused code = fake). 144p: never (720p minimum
  owner rule). Multiple audio: only where source provides it.
5 User: watchlist, favorites, history, continue, multiple profiles, Kids +
  parental, encrypted sync code, Supabase admin/catalog. Google sign-in /
  public registration / true cross-device account sync: NOT complete.
6 AI: similar/recommended, metadata auto-fill (owner add name/link),
  duplicate detection, genre/category suggestion. Natural-language AI
  assistant + AI subtitle translation: partial (auto-translate captions
  exist; chat assistant does not).
7 Details: poster, synopsis, cast, director, year, IMDb rating, country,
  language, genre, related/similar, episode guide, seasons. Trailer/
  backdrop/producer/company: only where verified data exists — gaps remain,
  never guessed.
8 Live TV: 101 channels, news/sports/entertainment, categories, channel
  search, favorite channels, live status auto-replace. Radio + EPG: not yet
  (needs verified 24/7 radio streams / real programme data).
9 Performance: lazy posters, cache-first SW, reduced-data mode, slow-net
  handling, offline shell. Code-splitting/minification: not yet (single
  app.js; staged later only with full regression test).
10 PWA: installable, icon, offline shell, auto-update reload, app-like nav.
  Push notifications: not yet (needs server/VAPID + permission flow).
11 Security: HTTPS, CSP, admin role/PIN/TOTP local, Supabase RLS, input
  validation, no secrets in public JS, Privacy + Terms (v363). Server rate
  limiting / CSRF: static site limits — real protection = account 2FA.
12 Admin: panel, view analytics, movie/series/Live TV management, import/
  export, bulk, metadata auto-fill, broken/dead-link auto-check + restore,
  backup/restore, activity log, roles. Maintenance mode: not yet.
13 Community: rating, share, report broken link/complaint box, recently
  popular, like/dislike + watchlist sharing (v366), my rating/review
  note local-only (v368). Public reviews/comments: not yet (needs
  server + moderation; never fake).
14 SEO: Search Console verified, sitemap, robots, canonical, structured
  data, OG/Twitter, 404, favicon/branding. Google indexing: pending.
  Custom domain: needs money (~1000-1500 BDT/yr) — owner decision.
15 Accessibility: skip-link, aria labels, contrast, larger text, captions,
  reduced motion, touch targets. Full screen-reader audit: staged later.
16 Monitoring: health watch, error log, broken link/image checks, backup,
  version history, rollback doc. Cross-browser/real-device: owner phone is
  ground truth; smoothness confirmation still pending.
17 Future: Android/Google TV interface, multi-device sync, personalized
  notifications, advanced analytics, multi-CDN — staged, server-dependent.

## Remaining (truthful, next stages in order)
A. Phone confirmation: smoothness, search history chips, offline notice.
B. Metadata gaps (director/cast/rating/trailer/backdrop) — fill verified only.
C. Radio (verified 24/7 only) + EPG if real data source found.
D. DONE v364 maintenance + analytics export; DONE v365 Top Rated +
   report-broken-link + alt/aria; DONE v366 watchlist share + like/dislike;
   DONE v367 smart search; DONE v368 my rating/review note (local);
   DONE v369 storage notice + update notice;
   DONE v370 TV remote/keyboard arrow navigation;
   DONE v371 See All rows + downloadable filter;
   DONE v372 favorite Live TV channels;
   DONE v373 My Stats (local analytics);

    DONE v374 new-since-last-visit notice (local);
    DONE v375 Most Popular row (real view counts, 6h cache);
    DONE v376 Home genre chips (real feed genre counts, tap = genre filter);
    DONE v377 Home industry chips (real feed industry counts, tap = industry filter);
    DONE v378 Home language chips (real feed language counts, English label, tap = language filter);
    DONE v379 Home country chips + Country filter (real feed country counts, English label, tap/select = country filter);
    DONE v380 Home year chips (real feed year counts, newest first, tap = year filter);
    DONE v381 Home IMDb rating chips (real feed rating counts, tap = smart search imdb X+);
    DONE v382 Home Browse kind chips (real feed kind counts, tap = Movies/Series/Natok tab);
    DONE v383 Home Studios chips + Studio filter (real providerName counts, tap/select = studio filter);
    DONE v384 Home Top Actors chips (real cast counts, tap = actor search);
    DONE v385 Home Top Directors chips (real director counts, tap = director search);
    DONE v386 Home Top Writers chips + director/writer feed preservation fix;
    DONE v387 Home A-Rated Movies row + A-Rated filter/smart search;
    DONE v388 Home Telefilms row (real genre Telefilm, See All = genre filter);
    DONE v389 Home Documentaries row; DONE v390 Home Animation row;
    DONE v391 Home Horror row; DONE v392 Home Comedy row.
   Radio/EPG still C.
E. Code-splitting/minification only with full QA regression pass.
F. Server-dependent: Google sign-in/public accounts, true sync, push
   notifications, comments/reviews, server rate limiting.
G. Google indexing + custom domain (owner money decision).

## Stage 17 done (v379, 2026-12-17)
- Home 🌏 Countries chips (§2 country sections): real feed country
  counts top 12, 18+ excluded, English labels; tap sets real filter.
- Advanced Filters (§3) now include Country select wired through
  S.filters.country, filteredItems, anyFilterActive, collections reset,
  Live TV/18+ section hiding. No login/mail wall, player untouched.
- Free-AI guide ch. BL + bug-scan marker MASTER_PLAN_STAGE17_V379.

## Stage 18 done (v380, 2026-12-17)
- Home 📅 Years chips (§2/§3): real feed year counts, newest 12 years,
  18+ excluded; tap sets the real existing year filter.
- Free-AI guide ch. BM + bug-scan marker MASTER_PLAN_STAGE18_V380.

## Stage 19 done (v381, 2026-12-17)
- Home ⭐ IMDb Rating chips (§2/§3): real feed rating counts
  (★8.0+/7.5+/7.0+/6.5+), 18+ excluded; tap runs real smart
  search "imdb X+", verified ratings only, best first.
- Free-AI guide ch. BN + bug-scan marker MASTER_PLAN_STAGE19_V381.

## Stage 20 done (v382, 2026-12-17)
- Home 🎬 Browse chips (§2): real feed kind counts
  (Movies/Series/Natoks), 18+ excluded; tap opens the real tab.
- Free-AI guide ch. BO + bug-scan marker MASTER_PLAN_STAGE20_V382.

## Stage 21 done (v383, 2026-12-17)
- Home 🏢 Studios chips (§2/§3): real feed providerName counts
  top 12, 18+ excluded; tap sets the real studio filter.
- Advanced Filters now include Studio select (top 60 studios by
  count) wired through S.filters.studio, filteredItems,
  anyFilterActive, collections reset, Live TV/18+ hiding.
  No login/mail wall, player untouched.
- Free-AI guide ch. BP + bug-scan marker MASTER_PLAN_STAGE21_V383.

## Stage 22 done (v384, 2026-12-17)
- Home 🎭 Top Actors chips (§2/§3): real feed cast counts
  top 12 (min 3 titles), 18+ excluded; tap runs real actor search.
- Free-AI guide ch. BQ + bug-scan marker MASTER_PLAN_STAGE22_V384.

## Stage 23 done (v385, 2026-12-17)
- Home 🎬 Top Directors chips (§2/§3): real feed director counts
  top 12 (min 3 titles), 18+ excluded; tap runs real director search.
  Verified director data only, never guessed.
- Free-AI guide ch. BR + bug-scan marker MASTER_PLAN_STAGE23_V385.

## Stage 24 done (v386, 2026-12-17)
- Home ✍️ Top Writers chips (§2/§3): real feed writer counts
  top 12 (min 3 titles), 18+ excluded; tap runs real writer search.
- Fixed feedItemToTitle dropping director/writer, so director and
  writer chips, search and detail credits now see verified feed data.
- Free-AI guide ch. BS + bug-scan marker MASTER_PLAN_STAGE24_V386.

## Stage 25 done (v387, 2026-12-17)
- Home 🎞️ A-Rated Movies row (§2): real aRated feed flag only
  (73 non-adult movies), best verified rating first, no row repeats,
  18+ excluded, hidden in Kids Mode, See All opens full real list.
- Advanced Filters (§3) A-Rated select + smart search "a rated movie"
  wired through S.filters.aRated / mgSmartMatch; no login/mail wall,
  player untouched. Manifest version aligned v380 -> v387.
- Free-AI guide ch. BT + bug-scan marker MASTER_PLAN_STAGE25_V387.

## Stage 26 done (v388, 2026-12-17)
- Home 📺 Telefilms row (§2): real genre==='Telefilm' feed titles
  only (93 at v388, kind natok), newest first, no row repeats,
  18+ excluded, See All sets the real genre filter.
- Free-AI guide ch. BU + bug-scan marker MASTER_PLAN_STAGE26_V388.

## Stage 27 (v389, 2026-12-17)
- Home Documentaries row (§2): real genre==='Documentary' titles, newest first, no repeats, 18+ excluded; See All sets real genre filter. No login/mail wall.
- Free-AI guide ch. BV + bug-scan marker MASTER_PLAN_STAGE27_V389.

## Stage 28 done (v390, 2026-12-17)
- Home 🎨 Animation row (§2): real genre==='Animation' feed titles
  only (101 in feed; the 1 adult entry stays out via visibleLibrary),
  newest first, no row repeats, 18+ excluded, See All sets the real
  genre filter. Also fixed syncSectionVisibility so Telefilms,
  Documentaries and Animation rows hide while filtering / off Home
  (previously only hidden on Live TV/18+).
- Free-AI guide ch. BW + bug-scan marker MASTER_PLAN_STAGE28_V390.

## Stage 29 done (v391, 2026-12-17)
- Home 👻 Horror row (§2): real genre==='Horror' feed titles only
  (110 non-adult), newest first, no row repeats, 18+ excluded,
  hidden in Kids Mode, See All sets the real genre filter.
  No Google/mail login wall for visitors (owner instruction).
- Free-AI guide ch. BX + bug-scan marker MASTER_PLAN_STAGE29_V391.

## Stage 30 done (v392, 2026-12-17)
- Home 😂 Comedy row (§2): real genre==='Comedy' feed titles only
  (329 non-adult in the v391 feed), newest first, no row repeats, 18+ excluded,
  See All sets the real genre filter. No Google/mail login wall
  for visitors (owner instruction).
- Free-AI guide ch. BY + bug-scan marker MASTER_PLAN_STAGE30_V392.

## Sticky tabs done (v393, 2026-12-17)
- Owner request: top Home/Movies/Series/Natok/Live TV buttons always
  visible while scrolling. Topbar + tabs wrapped in `.site-head`
  (position:sticky; top:0; z-index:50); modals stay above (z 80).
- Free-AI guide ch. BZ + bug-scan marker STICKY_TABS_V393.

## Dub chips under search (v394, 2026-12-17)
- Owner request: Hindi/Bengali/Urdu dub chips removed from Home top;
  they appear only under the search box on search focus, tap applies
  the real language filter (all kinds). Free-AI guide ch. CA +
  bug-scan marker DUB_SEARCH_CHIPS_V394.

## Desktop + clear search (v395, 2026-12-17)
- Desktop-style test: >=1024px centred 1440px shell (1600px on wide),
  8 filters in 2 clean rows of 4, chips wrap, visible row scrollbars,
  centred modals, 6-column collections. Phone layout untouched.
- Search clearly understandable: placeholder names movie/series/natok/actor,
  larger gold-bordered box, visible / key hint, / or Ctrl/Cmd+K focuses
  search, Escape clears. Free-AI guide ch. CB + marker
  DESKTOP_CLEAR_SEARCH_V395.
