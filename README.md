# মুভিঘর — Movieghar (Standalone)

A complete, standalone মুভিঘর website that runs on **any static hosting** —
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
| Owner's repos only: no built-in providers — only repositories the owner adds | Admin → Repositories |
| Universal Search: local library + added repos | Top search bar |
| Mega Repo: no built-in providers; the owner's three repos are pre-loaded, any repo can be added, enabled/disabled, deleted | Providers section + Admin → Repositories |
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
and **deleted**. There are no built-in providers — only the owner's own repos are pre-loaded; if an
added repo reuses a provider id, it is kept under a separate internal id.

Manifests are **data only — never executed as code**. Only add repos you trust,
and only free / public-domain / authorized sources.

### Custom repository feed checks (2026-12-14)

For a custom provider to import playable movie entries, its `adapter.feedUrl`
must return a JSON array or `movies` / `items` list. Each imported movie
must include:

- `year`: verified original release year, **2010 or newer**.
- `videoUrl`: HTTPS direct video URL on Movieghar's approved video-host list.
- `height` (or `videoHeight`) >= 720, or a `resolution` / `quality` value
  such as `1080p` or `720p`.
- `sourceLicense` or `license`: `CC0`, `CC-BY`, `CC-BY-SA`, or
  `public-domain`, plus an HTTPS `licenseUrl` on a recognized licensing /
  source host. Unlicensed uploads and unknown license claims are rejected.

The first custom-feed test imports at most **10** eligible entries per provider.
Rejected entries are skipped; an empty eligible set leaves the existing library
unchanged. This is a client-side feed gate, not a guarantee that a remote
repository is trustworthy: review the repository and license evidence yourself.


1. Open the site, tap **Admin**, and set your PIN (first run asks you to create one).
2. Optional: Admin → Repositories → add more extension repos.

## What this build can and cannot do (honest)

**Can:**
- Run anywhere static hosting works, including free GitHub Pages.
- Play videos from the owner's own added repositories and uploads. There are
  no built-in providers — movies come only from repos the owner adds.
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
## মুভিঘর (Movieghar) — live

- https://anxietyovrof-code.github.io/Movieghar/
- https://movieghar-32l.pages.dev/

Free official movies, natoks, series, cartoon/anime, Islamic and dubbed content plus Live TV. Catalog: 3989 titles (auto-updated hourly by the free AI). Privacy: watchlist/history/settings stay in the visitor's browser; the view counter stores counts only; complaint messages are emailed to the owner via FormSubmit only when a visitor sends one (name/contact optional).
