#!/usr/bin/env python3
"""Bounded Internet Archive CC movie discovery for Movieghar.

Only exact CC BY / CC BY-SA / CC0 licenses are accepted. This adapter
never treats an Archive.org upload as public-domain merely because it is
hosted there. It writes through free_ai_hunt's guarded feed writer.
"""
import argparse
import json
import os
import re
import sys
import urllib.parse
from datetime import datetime, timezone

import free_ai_hunt as core

IA_ROOT = "https://archive.org"
MAX_RESULTS = 40
MAX_ADDS = 3
MIN_YEAR = 2010
CURRENT_YEAR = datetime.now(timezone.utc).year
MAX_JSON_BYTES = 4 * 1024 * 1024
IA_CC_HUNT_V1 = True
LICENSES = {
    "https://creativecommons.org/licenses/by/4.0/",
    "https://creativecommons.org/licenses/by/3.0/",
    "https://creativecommons.org/licenses/by-sa/4.0/",
    "https://creativecommons.org/licenses/by-sa/3.0/",
    "https://creativecommons.org/publicdomain/zero/1.0/",
}
IDENTIFIER_RE = re.compile(r"^[A-Za-z0-9._-]{1,120}$")


def _safe_archive_url(url):
    try:
        parsed = urllib.parse.urlparse(url)
        host = (parsed.hostname or "").lower()
        return (parsed.scheme == "https" and
                (host == "archive.org" or host.endswith(".archive.org")) and
                parsed.port in (None, 443) and
                not parsed.username and not parsed.password)
    except Exception:
        return False


def _get_json(url, timeout=15):
    if not _safe_archive_url(url):
        return None
    try:
        response = core.requests.get(
            url, headers=core.UA, timeout=timeout, allow_redirects=False,
            stream=True)
        if response.status_code != 200:
            response.close()
            return None
        body = bytearray()
        for chunk in response.iter_content(65536):
            body.extend(chunk)
            if len(body) > MAX_JSON_BYTES:
                response.close()
                return None
        response.close()
        return json.loads(body.decode("utf-8"))
    except Exception as exc:
        core.log(f"[ia-cc] metadata request failed safely: {type(exc).__name__}")
        return None


def _head_ok(url, video=False):
    if not _safe_archive_url(url):
        return False
    try:
        response = core.requests.head(
            url, headers=core.UA, timeout=18, allow_redirects=True)
        final_url = response.url
        good_host = _safe_archive_url(final_url)
        content_type = (response.headers.get("Content-Type") or "").lower()
        size = int(response.headers.get("Content-Length") or 0)
        status_ok = response.status_code in (200, 206)
        response.close()
        if not (good_host and status_ok):
            return False
        if video and (not any(t in content_type for t in ("video/mp4", "application/octet-stream")) or size <= 0):
            return False
        if not video and not content_type.startswith("image/"):
            return False
        return True
    except Exception:
        return False


def _duration_seconds(value):
    raw = str(value or "").strip()
    if not raw:
        return 0
    try:
        if ":" in raw:
            parts = [int(float(x)) for x in raw.split(":")]
            total = 0
            for part in parts:
                total = total * 60 + part
            return total
        return int(float(raw))
    except (TypeError, ValueError):
        return 0


def _license(metadata):
    raw = str(metadata.get("licenseurl") or "").strip()
    try:
        parsed = urllib.parse.urlparse(raw)
        if parsed.scheme not in ("http", "https"):
            return ""
        if parsed.hostname != "creativecommons.org" or parsed.query or parsed.fragment:
            return ""
        canonical = "https://creativecommons.org" + parsed.path.rstrip("/") + "/"
        return canonical if canonical in LICENSES else ""
    except Exception:
        return ""


def _catalog_license_code(license_url):
    """Map canonical Creative Commons URL to the app's strict feed schema."""
    if license_url == "https://creativecommons.org/publicdomain/zero/1.0/":
        return "CC0"
    patterns = {
        "https://creativecommons.org/licenses/by/3.0/": "CC-BY-3.0",
        "https://creativecommons.org/licenses/by/4.0/": "CC-BY-4.0",
        "https://creativecommons.org/licenses/by-sa/3.0/": "CC-BY-SA-3.0",
        "https://creativecommons.org/licenses/by-sa/4.0/": "CC-BY-SA-4.0",
    }
    return patterns.get(str(license_url or ""), "")


def _file_details(files):
    candidates = []
    for item in files if isinstance(files, list) else []:
        if not isinstance(item, dict):
            continue
        name = str(item.get('name') or '')
        fmt = str(item.get('format') or '').casefold()
        try:
            height = int(item.get('height') or 0)
            width = int(item.get('width') or 0)
            size = int(item.get('size') or 0)
        except (TypeError, ValueError):
            continue
        if (not name.lower().endswith('.mp4') or '/' in name or chr(92) in name or
                fmt not in ('mpeg4', 'mpeg-4', 'mp4') or
                height < 720 or width < 1280 or size <= 0):
            continue
        candidates.append((height, width, size, name))
    if not candidates:
        return None
    height, width, size, name = max(candidates)
    return {'name': name, 'height': height, 'width': width, 'size': size}


def _file_choice(files):
    details = _file_details(files)
    return details['name'] if details else None

def _search_url():
    licenses = sorted(LICENSES)
    license_query = " OR ".join(
        'licenseurl:"' + item + '"' for item in licenses)
    query = (f"mediatype:movies AND year:[{MIN_YEAR} TO {CURRENT_YEAR}] AND (" +
             license_query + ")")
    params = {
        "q": query,
        "fl[]": ["identifier", "title", "year", "licenseurl"],
        "rows": str(MAX_RESULTS),
        "page": "1",
        "output": "json",
        "sort[]": "downloads desc",
    }
    return IA_ROOT + "/advancedsearch.php?" + urllib.parse.urlencode(params, doseq=True)


def run(root, limit=5, dry_run=False):
    if core.requests is None:
        core.log("[ia-cc] requests package unavailable; skipped.")
        return 2
    limit = max(1, min(10, int(limit)))
    feed, existing_ids, existing_titles = core.load_feed(root)
    existing_urls = {
        str(entry.get("videoUrl") or "").strip()
        for entry in feed if isinstance(entry, dict)
    }
    payload = _get_json(_search_url())
    docs = (((payload or {}).get("response") or {}).get("docs") or [])
    if not isinstance(docs, list):
        core.log("[ia-cc] search response malformed; no changes.")
        return 0
    core.log(f"[ia-cc] Archive.org CC search returned {len(docs)} records.")
    additions = []
    checked = 0
    for doc in docs:
        if checked >= limit or len(additions) >= MAX_ADDS:
            break
        if not isinstance(doc, dict):
            continue
        identifier = str(doc.get("identifier") or "")
        if not IDENTIFIER_RE.fullmatch(identifier):
            continue
        year_text = str(doc.get("year") or "")
        if not year_text.isdigit() or int(year_text) < MIN_YEAR:
            continue
        title = core._clean_untrusted(doc.get("title") or "", 180).strip()
        if not title or core.norm_title(title) in existing_titles:
            continue
        if any(word in core._fold_title(title) for word in core.BLOCKED_TITLES):
            continue
        checked += 1
        metadata_payload = _get_json(
            IA_ROOT + "/metadata/" + urllib.parse.quote(identifier, safe=""))
        metadata = (metadata_payload or {}).get("metadata") or {}
        if not isinstance(metadata, dict):
            continue
        license_url = _license(metadata)
        if not license_url:
            core.log(f"[ia-cc] skip {title[:60]} — no accepted explicit license.")
            continue
        if str(metadata.get("year") or year_text) != year_text:
            continue
        runtime = _duration_seconds(metadata.get("runtime"))
        if runtime < core.MIN_DURATION_S:
            core.log(f"[ia-cc] skip {title[:60]} — full runtime unverifiable/too short.")
            continue
        media = _file_details((metadata_payload or {}).get("files"))
        if not media:
            core.log(f"[ia-cc] skip {title[:60]} — no MP4 with verified 720p dimensions.")
            continue
        video_url = (IA_ROOT + "/download/" + urllib.parse.quote(identifier, safe="") +
                     "/" + urllib.parse.quote(media["name"], safe=""))
        if video_url in existing_urls or not _head_ok(video_url, video=True):
            core.log(f"[ia-cc] skip {title[:60]} — MP4 HEAD/redirect check failed.")
            continue
        poster_url = IA_ROOT + "/services/img/" + urllib.parse.quote(identifier, safe="")
        if not _head_ok(poster_url, video=False):
            core.log(f"[ia-cc] skip {title[:60]} — poster check failed.")
            continue
        entry = {
            "addedBy": "ChatGPT",
            "addedDate": core.today_dhaka(),
            "country": "আন্তর্জাতিক",
            "description": "Internet Archive-এ প্রকাশিত সম্পূর্ণ ভিডিও; যাচাইকৃত Creative Commons লাইসেন্স: " + license_url,
            "genre": "",
            "industry": "বিশ্ব সিনেমা",
            "kind": "movie",
            "language": str(metadata.get("language") or "অজানা")[:40],
            "name": title,
            "poster": poster_url,
            "providerName": "Internet Archive (CC licensed)",
            "sourceType": "creative_commons",
            "sourceLicense": _catalog_license_code(license_url),
            "licenseUrl": license_url,
            "width": media["width"],
            "height": media["height"],
            "resolution": str(media["height"]) + "p",
            "videoUrl": video_url,
            "year": int(year_text),
        }
        additions.append(entry)
        existing_titles.add(core.norm_title(title))
        existing_urls.add(video_url)
        core.log(f"[ia-cc] verified candidate: {title} ({year_text})")
    if not additions:
        core.log("[ia-cc] no new fully verified 2010+ CC movies; feed unchanged.")
        return 0
    if dry_run:
        core.log(f"[ia-cc] DRY RUN — {len(additions)} candidate(s), feed not written.")
        return 0
    feed.extend(additions)
    core._write_feed(root, feed, style="pretty")
    core.log(f"[ia-cc] added {len(additions)} verified movie(s); total feed {len(feed)}.")
    return 0


def main():
    parser = argparse.ArgumentParser(description="Bounded legal Internet Archive CC movie hunt")
    parser.add_argument("--root", default=".")
    parser.add_argument("--limit", type=int, default=5)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    core._RUN_CONTEXT.update({"mode": "ia-cc-hunt", "root": args.root,
                              "dry_run": args.dry_run})
    if core._schedule_retry_guard():
        return 0
    try:
        return run(args.root, args.limit, args.dry_run)
    except core.FeedGuardError as exc:
        core.log(f"[ia-cc] guarded write refused: {exc}")
        return 2


if __name__ == "__main__":
    sys.exit(main())
