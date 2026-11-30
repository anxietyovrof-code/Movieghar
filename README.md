# সিনেমাঘর — Cinema Ghor (Standalone)

A complete, standalone Cinema Ghor website that runs on **any static hosting** —
GitHub Pages (free), Netlify, Vercel, or any plain web server. No build step, no
server, no `npm install`. Just upload this folder and open `index.html`.

> **No Rafi series, no "View" video in this build** — by the owner's decision.
> Movies come only through the repo extension system (see below).

## What is inside

| Feature | Where |
|---|---|
| Premium pure-black (`#000`) UI, gold accent, 6 accent themes, card density, hero on/off | Settings ⚙ |
| 10 UI languages: বাংলা, English, हिन्दी, Español, العربية, Português, Français, Deutsch, Türkçe, Русский | Settings ⚙ |
| Library: Movies / Series / Other, search, genre / language / year / provider filters, sort | Home tabs |
| Favorites, Watchlist, Watch history, Continue Watching (resume per device) | Tabs + cards |
| Discover (TMDb): trending, search, details, cast, trailers, legal watch-provider links | Discover tab — needs your own free TMDb key (typed in, memory only, never saved) |
| Internet Archive: 29,657 public-domain feature films, 48 per page, infinite scroll | Archive tab |
| Universal Search: local library + Internet Archive | Top search bar |
| Mega Repo: fetches `repo.json` → `plugins.json` → 7 provider manifests, health status, sync log; if live sync fails the baked catalog keeps working | Providers section + Admin → Mega Repo |
| Extensions & Repositories: add any repo URL (`repo.json` → `plugins.json` → manifests), enable/disable/delete, JSON paste-import (max 500) | Admin → Repositories |
| Player: one-tap autoplay, center-tap play/pause, double-tap ±10s, speed, quality menu (smallest playable MP4 first), subtitles (.srt/.vtt upload), audio-track selection, PiP, fullscreen, screen lock, resume, next-episode + autoplay-next, download with progress + cancel, progress-aware buffering (up to ~80s on slow networks), auto-retry + clear Bengali error state | Player modal |
| Admin panel: PIN-protected (PBKDF2 hash, 5 wrong attempts = 15-min lock, 30-min session auto-lock, weak PINs rejected), add/edit/delete titles, upload video/poster/subtitle (stored in this browser via IndexedDB), manage repos + Mega Repo sync | Admin 🔒 |
| Security: CSP, no external scripts/ads, no `eval`, no `innerHTML` with data, video URLs allowlisted to verified hosts, upload content-type checks | Built in |

## Deploy — GitHub Pages (free)

1. Create a **new public repository** on github.com (e.g. `cinemaghar-standalone`).
   The GitHub App cannot create repos — create it yourself, it takes 30 seconds.
2. Upload this whole folder to the repo (web upload, or `git push` from your computer).
3. Repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main**,
   Folder: **/(root)** → **Save**.
4. Wait 1–3 minutes. Your site is live at:
   `https://<your-username>.github.io/<repo-name>/`

## Deploy — Netlify / any static host

- **Netlify:** drag this folder onto https://app.netlify.com/drop — done.
- **Any web host / cPanel / VPS:** upload the folder contents to the web root
  (`public_html`, `www`, or `htdocs`) and open the domain. Nothing else to install.
- **Local test:** `python3 -m http.server 8000` inside this folder, then open
  `http://localhost:8000/`. (Opening `index.html` directly with `file://` also
  works for browsing, but `fetch()` of local JSON files is blocked by some
  browsers under `file://` — use a tiny local server for a full test.)

## Custom domain (later, when you buy one)

1. Buy the domain at any registrar (~$10–15/year).
2. In the repo, add a file named `CNAME` containing just the domain name.
3. At the registrar, point the domain to GitHub Pages (A records / CNAME as
   GitHub's docs say) and enable HTTPS in repo → Settings → Pages.

## Adding any repo extension (fully open-ended)

Admin → Repositories → paste **any** `repo.json` URL and tap **Add repository**.
The app reads `repo.json` → `pluginLists` → `plugins.json` → each provider
manifest, registers the providers, and loads their movie feeds into the
library. Every added repo can be **edited** (change its URL), **enabled /
disabled** (whole repo, or each provider separately in the Providers section),
and **deleted** — with no restriction to the built-in providers. The 7 legal
providers stay pre-connected and are never replaced by an added repo; if an
added repo reuses a provider id, it is kept under a separate internal id.

Manifests are **data only — never executed as code**. Only add repos you trust,
and only free / public-domain / authorized sources.

1. Open the site, tap **Admin**, and set your PIN (first run asks you to create one).
2. Optional: in the **Discover** tab, paste your free TMDb API key
   (themoviedb.org → Settings → API). It stays only in that browser tab's memory.
3. Optional: Admin → Repositories → add more extension repos.

## What this build can and cannot do (honest)

**Can:**
- Run anywhere static hosting works, including free GitHub Pages.
- Play real, full, free / public-domain / Creative Commons films through the
  7 pre-connected authorized providers (Internet Archive, Blender Open Movies,
  Cinema Ghor feed, YouTube official embeds, TMDb metadata, legal watch
  providers, your own uploads).
- Load any additional provider through the CloudStream-style extension system:
  add a repository URL and the app reads its `repo.json` → `plugins.json` →
  manifests. Manifests are **data only — never executed as code**.

**Cannot:**
- **No shared server database on static hosting.** The library, uploads,
  watchlist, history and settings live in each visitor's own browser
  (localStorage / IndexedDB). Two devices do not share one library. A shared
  library needs a real backend server, which static hosting does not provide.
- **TMDb Discover needs your own free key.** Without it, Discover honestly
  reports "not configured". The key is never baked into the code.
- **Only free / public-domain / authorized sources.** No piracy repos or
  sources are included, and none should be added — they can get the site shut
  down. If a repo you add contains pirated content, that is on the repo, not
  this app; the app never executes repo code.
- **Playback depends on the visitor's network.** Archive.org videos are large
  files; the player picks the smallest playable copy first and waits patiently
  on slow networks, but a network that blocks archive.org cannot play them.

## Files

```
index.html            — app shell (CSP, modals, player)
css/app.css           — pure-black premium theme, themes + density
js/app.js             — all app logic (i18n, catalog, IA, player, admin, PIN)
manifest.webmanifest  — PWA install info (name, icons, pure-black theme)
sw.js                 — service worker: installable app + fast repeat loads
icons/                — app icons (icon.svg + 192 / 512 / maskable / Apple touch icon)
TROUBLESHOOTING.md    — every known issue and how to fix it
data/feed.json        — built-in movie feed (25 entries; app shows only real full films)
data/mega-repo/       — baked repo.json, plugins.json, extensions/*.json (7 providers)
.nojekyll            — GitHub Pages: serve files as-is
README.md             — this file
```

## Security notes

- PIN is stored only as a PBKDF2-HMAC-SHA-256 hash (100,000 iterations, random
  salt) via WebCrypto. The plain PIN is never stored.
- All text from data files, feeds and user input is inserted with `textContent`
  / `createElement` only — never `innerHTML`.
- Video/download URLs are allowlisted to `archive.org` (+ `*.archive.org`),
  `media.w3.org`, `*.w3.org`, `download.blender.org`, `vjs.zencdn.net`,
  `interactive-examples.mdn.mozilla.net`, same-origin files, and `blob:` URLs
  for local uploads. `javascript:` / `data:` / executable URLs are rejected.
- Uploads accept `video/*`, `image/*`, `.srt` / `.vtt` only (video max 200 MB).

## License of the content

- Blender open movies: CC-BY. Internet Archive classics: public domain.
- MDN / W3C / Video.js samples: CC0 / public samples.
- This app's own code: free to use and modify.
