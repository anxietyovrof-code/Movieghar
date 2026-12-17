#!/usr/bin/env python3
"""QA_FIX_V325 — QA regression checks (roadmap points 111-120, v325 reality).

Read-only. Run manually:  python3 scripts/qa_regression.py [--root .]
(QA_FIX_V325 note: scripts/free_ai_hunt.py does not import run_qa yet,
so the hourly bug-scan does not run this check today — do not claim it
does until that import actually lands and a run proves it.)
Covers: version consistency (sw/status/app/manifest), roadmap markers,
feed integrity (duplicate IDs, blanks, counts), Live TV presence,
network-first catalog + offline fallback, backup/snapshot + security markers, player
freeze guards, SEO basics, secret-leak patterns. Never edits anything,
never guesses; failures are reported, not auto-fixed.
Exit 0 = no hard failures (warnings allowed), 1 = hard failure.
"""
import json
import os
import re
import sys

# QA_FIX_V325: only markers that actually shipped live. The old v314
# markers (ROADMAP_FINAL_V314 / mg314Box / mgYtDiag / mgSnapshots /
# mg314-toast) were prepared locally but never merged, so checking for
# them produced 8 false failures. Do not re-add a marker here until it
# is verified in the live files.
MARKERS = {
    "js/app.js": ("ROADMAP_V300_V310", "ROADMAP_REMAINING_V312",
                  "ROADMAP_MISSING_V313", "PERF_DEEP_V323",
                  "LIVE_TV_ONLY_V324", "PROBLEM_FIX_V325", "mg313Box"),
    "css/app.css": ("ROADMAP_V300_V310", "ROADMAP_MISSING_V313",
                    "PERF_DEEP_V323", "LIVE_TV_ONLY_V324"),
    "sw.js": ("PERF_DEEP_V323", "LIVE_TV_ONLY_V324", "PROBLEM_FIX_V325"),
    "scripts/free_ai_hunt.py": ("PROBLEM_FIX_V325", "run_director_fill",
                                "ai-control.json"),
    "scripts/qa_regression.py": ("QA_FIX_V325",),
    "docs/QA_REGRESSION.md": ("QA_FIX_V325",),
}
SECRET_PATTERNS = (
    r"AIza[0-9A-Za-z_\-]{20,}",          # Google API key shape
    r"ghp_[0-9A-Za-z]{20,}",             # GitHub PAT shape
    r"github_pat_[0-9A-Za-z_]{20,}",
    r"sk-[0-9A-Za-z]{20,}",              # OpenAI-style key shape
)


def run_qa(root="."):
    """Return {'fail': [...], 'warn': [...], 'counts': {...}}."""
    fail, warn, counts = [], [], {}

    def read(rel):
        try:
            with open(os.path.join(root, rel), encoding="utf-8") as fh:
                return fh.read()
        except OSError:
            return None

    # --- version consistency: all four together ---
    sw = read("sw.js") or ""
    m = re.search(r"movieghar-(v\d+)", sw)
    ver = m.group(1) if m else None
    counts["version"] = ver
    if not ver:
        fail.append("sw.js cache version not found")
    app = read("js/app.js") or ""
    m = re.search(r"APP_VERSION\s*=\s*'(v\d+)'", app)
    if not m or m.group(1) != ver:
        fail.append(f"APP_VERSION {m.group(1) if m else None} != sw {ver}")
    try:
        status = json.loads(read("data/status.json") or "{}")
    except ValueError:
        status = {}
        fail.append("data/status.json invalid JSON")
    if status.get("version") != ver:
        fail.append(f"status version {status.get('version')} != sw {ver}")
    try:
        manifest = json.loads(read("manifest.webmanifest") or "{}")
    except ValueError:
        manifest = {}
        fail.append("manifest.webmanifest invalid JSON")
    if manifest.get("version") != ver:
        fail.append(f"manifest version {manifest.get('version')} != sw {ver}")

    # --- roadmap/feature markers ---
    for rel, marks in MARKERS.items():
        src = read(rel)
        if src is None:
            fail.append(f"{rel} unreadable")
            continue
        for mark in marks:
            if mark not in src:
                fail.append(f"marker '{mark}' missing in {rel}")

    # --- catalog freshness: feed.json is network-first by design (v293).
    # It is deliberately NOT in the precache CORE list: the catalog updates
    # several times a day via feed-only pushes, and a precached copy would
    # hide new titles. The fetch handler caches each successful response,
    # so the cache is the offline fallback only.
    if "data/feed.json" not in sw and "feed|status" not in sw:  # MASTER_PLAN_STAGE1_V363 QA regex-escape fix
        fail.append("sw.js lost the data/feed.json network-first note")
    if "caches.match" not in sw and "cache.match" not in sw:
        fail.append("sw.js has no cache fallback (offline broken)")

    # --- feed integrity ---
    try:
        feed = json.loads(read("data/feed.json") or "[]")
    except ValueError:
        feed = []
        fail.append("data/feed.json invalid JSON")
    counts["titles"] = len(feed)
    counts["episodes"] = sum(len(e.get("episodes") or []) for e in feed)
    for kind in ("movie", "series", "natok"):
        counts[{"movie":"movies","series":"series","natok":"natoks"}[kind]] = sum(1 for e in feed if e.get("kind") == kind)
    ids = [e["youtubeId"] for e in feed if e.get("youtubeId")]
    counts["duplicateIds"] = len(ids) - len(set(ids))
    if counts["duplicateIds"]:
        fail.append(f"{counts['duplicateIds']} duplicate YouTube IDs")
    ny = [(str(e.get("name", "")).lower(), e.get("year")) for e in feed]
    counts["duplicateNameYear"] = len(ny) - len(set(ny))
    if counts["duplicateNameYear"]:
        warn.append(f"{counts['duplicateNameYear']} duplicate name+year "
                    "(report-only, never auto-delete)")
    for field in ("director", "writer", "cast", "rating", "year",
                  "genre", "industry", "country", "poster"):
        counts[field] = sum(1 for e in feed if e.get(field))
        counts[field + "Blank"] = len(feed) - counts[field]
    counts["singleEpSeries"] = sum(
        1 for e in feed
        if e.get("kind") == "series" and len(e.get("episodes") or []) == 1)
    if counts["posterBlank"]:
        warn.append(f"{counts['posterBlank']} titles missing poster")
    bad_year = [e.get("name") for e in feed
                if isinstance(e.get("year"), int)
                and not 1900 <= e["year"] <= 2026]
    if bad_year:
        warn.append(f"implausible years: {bad_year[:5]}")
    adult_leak = [e.get("name") for e in feed
                  if e.get("adult") and e.get("kind") in ("movie", "natok")]
    counts["adultInMainKinds"] = len(adult_leak)

    # --- Live TV presence (list-first, channels defined) ---
    counts["liveChannelRefs"] = app.count("liveChannel")
    if "LIVE_CHANNELS" not in app:
        fail.append("LIVE_CHANNELS missing in js/app.js (Live TV broken)")
    live_n = status.get("liveChannels")
    counts["liveChannelsStatus"] = live_n
    if not live_n:
        warn.append("status.json liveChannels missing/0")

    # --- playback / player freeze guards (logic markers, no redesign) ---
    for mark in ("enablejsapi=1", "ytEnableSubtitles", "saveYtPosition"):
        if mark not in app:
            fail.append(f"playback marker '{mark}' missing in js/app.js")
    if "mgPlayDiag" not in app:
        warn.append("playback diagnostics log (mgPlayDiag) missing")

    # --- backup / security markers ---
    for mark in ("mgSnapshot", "mgEncExport", "__mg2faGate"):
        if mark not in app:
            fail.append(f"backup/security marker '{mark}' missing")
    ctl = read("data/ai-control.json")
    if ctl is None:
        warn.append("data/ai-control.json missing (owner hold switch)")
    else:
        try:
            counts["aiHold"] = bool(json.loads(ctl).get("hold"))
        except ValueError:
            fail.append("data/ai-control.json invalid JSON")
    for rel in ("js/app.js", "index.html", "scripts/free_ai_hunt.py"):
        src = read(rel) or ""
        for pat in SECRET_PATTERNS:
            if re.search(pat, src):
                fail.append(f"possible secret ({pat[:12]}…) in {rel}")

    # --- SEO basics: relative canonical (hosts stay separate) ---
    index = read("index.html") or ""
    if 'rel="canonical" href="./"' not in index:
        fail.append("index.html canonical is not relative ./ (host merge risk)")
    sm = read("sitemap.xml") or ""
    counts["sitemapUrls"] = sm.count("<loc>")
    if counts["sitemapUrls"] < 100:
        warn.append(f"sitemap only {counts['sitemapUrls']} URLs")

    return {"fail": fail, "warn": warn, "counts": counts}


def main(argv):
    root = "."
    if "--root" in argv:
        root = argv[argv.index("--root") + 1]
    out = run_qa(root)
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"QA {'FAIL' if out['fail'] else 'PASS'}: "
          f"{len(out['fail'])} fail, {len(out['warn'])} warn")
    return 1 if out["fail"] else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
