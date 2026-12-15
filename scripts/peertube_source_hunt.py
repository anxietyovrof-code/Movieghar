#!/usr/bin/env python3
"""PeerTube federated-source hunt. Only explicit reusable CC licences and verified direct files."""
import argparse
import json
import os
import re
import sys
import urllib.parse
from datetime import datetime, timezone

import free_ai_hunt as core

DEFAULT_INSTANCES = ("https://peer.tube", "https://framatube.org")
ALLOWED_ROOTS = ("peer.tube", "framatube.org")
MIN_YEAR = 2010
MAX_ADDS = 10
MIN_RUNTIME = 70 * 60
MAX_RESULTS = 25
# PeerTube's built-in catalogue supplies a label, not a Creative Commons
# version. Preserve that exact declaration; never invent a version number.
LICENSE_LABELS = {
    "attribution": ("Attribution (PeerTube; version unspecified)", "https://creativecommons.org/licenses/"),
    "attribution - share alike": ("Attribution-ShareAlike (PeerTube; version unspecified)", "https://creativecommons.org/licenses/"),
    "public domain": ("Public Domain (as declared by PeerTube)", "https://creativecommons.org/publicdomain/"),
}
ID_RE = re.compile(r"^[A-Za-z0-9-]{1,100}$")


def _instance(value):
    try:
        u = urllib.parse.urlparse(str(value).strip().rstrip("/"))
        host = (u.hostname or "").lower()
        if (u.scheme != "https" or u.port not in (None, 443) or
                u.username or u.password or
                not any(host == root or host.endswith("." + root) for root in ALLOWED_ROOTS)):
            return ""
        return "https://" + host
    except Exception:
        return ""


def _safe_url(url, instance):
    try:
        u = urllib.parse.urlparse(str(url or ""))
        base = urllib.parse.urlparse(instance)
        host = (u.hostname or "").lower()
        return (u.scheme == "https" and u.port in (None, 443) and
                not u.username and not u.password and
                (host == base.hostname or host.endswith("." + base.hostname)))
    except Exception:
        return False


def _json(url, instance):
    if not _safe_url(url, instance):
        return None
    try:
        r = core.requests.get(url, headers=core.UA, timeout=18, allow_redirects=False)
        if r.status_code != 200:
            return None
        data = r.json()
        return data if isinstance(data, dict) else None
    except Exception as exc:
        core.log("[peertube] API request failed safely: " + type(exc).__name__)
        return None


def _head(url, instance):
    if not _safe_url(url, instance):
        return False
    try:
        r = core.requests.head(url, headers=core.UA, timeout=18, allow_redirects=False)
        final = urllib.parse.urlparse(r.url)
        h = (final.hostname or "").lower()
        base_host = urllib.parse.urlparse(instance).hostname
        ctype = (r.headers.get("Content-Type") or "").lower()
        size = int(r.headers.get("Content-Length") or 0)
        # Do not follow redirects: the initial response must itself be a valid
        # HTTPS media response on this instance, preventing redirect-based SSRF.
        safe_final = (final.scheme == "https" and final.port in (None, 443) and
                      not final.username and not final.password and
                      (h == base_host or h.endswith("." + base_host)))
        ok = r.status_code in (200, 206) and safe_final
        r.close()
        return bool(ok and size > 0 and ("video/" in ctype or "application/octet-stream" in ctype))
    except Exception:
        return False


def _year(video):
    # Upload/publication date is not proof of a film's release year.
    # Require PeerTube's explicit original publication date; unknown means reject.
    raw = str(video.get("originallyPublishedAt") or "")[:4]
    return int(raw) if raw.isdigit() else 0


def _source_file(source, instance):
    if not isinstance(source, dict):
        return None
    try:
        width = int(source.get("width") or 0)
        height = int(source.get("height") or 0)
        size = int(source.get("size") or 0)
    except (TypeError, ValueError):
        return None
    url = source.get("fileDownloadUrl")
    if width < 1280 or height < 720 or size <= 0 or not _safe_url(url, instance):
        return None
    return {"height": height, "width": width, "size": size, "url": str(url)}


def _best_public_file(files, instance):
    """Choose the highest-resolution public downloadable file from VideoFile[]."""
    candidates = []
    for item in files if isinstance(files, list) else []:
        media = _source_file(item, instance)
        if not media:
            continue
        if item.get("hasVideo") is False:
            continue
        candidates.append(media)
    if not candidates:
        return None
    return max(candidates, key=lambda item: (item["height"], item["width"], item["size"]))


def _best_public_stream(playlists, instance):
    """Pick a public HLS playlist only when its rendition metadata proves 720p+."""
    candidates = []
    for playlist in playlists if isinstance(playlists, list) else []:
        if not isinstance(playlist, dict):
            continue
        url = playlist.get("playlistUrl")
        if not _safe_url(url, instance):
            continue
        heights = []
        for item in playlist.get("files") if isinstance(playlist.get("files"), list) else []:
            if not isinstance(item, dict):
                continue
            resolution = item.get("resolution") or {}
            try:
                height = int(item.get("height") or 0)
                if not height:
                    height = int(resolution.get("id") or 0) if isinstance(resolution, dict) else int(resolution or 0)
            except (TypeError, ValueError):
                height = 0
            if not height and isinstance(resolution, dict):
                match = re.search(r"(\d{3,4})\s*p", str(resolution.get("label") or ""), re.I)
                if match:
                    height = int(match.group(1))
            if height >= 720:
                heights.append(height)
        if heights:
            candidates.append((max(heights), str(url)))
    return {"height": max(candidates)[0], "url": max(candidates)[1]} if candidates else None


def _hls_manifest_ok(url, instance):
    """Check that a public HLS manifest is reachable and references same-instance URLs."""
    if not _safe_url(url, instance):
        return False
    try:
        response = core.requests.get(url, headers=core.UA, timeout=18, allow_redirects=False)
        if response.status_code != 200:
            response.close()
            return False
        content_type = (response.headers.get("Content-Type") or "").lower()
        body = response.text[:1024 * 1024]
        response.close()
        if "#EXTM3U" not in body[:128] or ("mpegurl" not in content_type and "text/plain" not in content_type and "application/octet-stream" not in content_type):
            return False
        base = urllib.parse.urljoin(url, ".")
        checked = 0
        for line in body.splitlines():
            value = line.strip()
            if not value or value.startswith("#"):
                continue
            target = urllib.parse.urljoin(base, value)
            if not _safe_url(target, instance):
                return False
            checked += 1
            if checked >= 8:
                break
        return checked > 0
    except Exception:
        return False


def _license(video):
    """Require an exact, versioned Creative Commons URL; labels alone are not proof."""
    licence = video.get("licence") or {}
    if not isinstance(licence, dict):
        return None
    raw = str(licence.get("url") or licence.get("licenseUrl") or "").strip()
    try:
        parsed = urllib.parse.urlparse(raw)
        if parsed.scheme != "https" or parsed.hostname != "creativecommons.org" or parsed.query or parsed.fragment:
            return None
        canonical = "https://creativecommons.org" + parsed.path.rstrip("/") + "/"
    except Exception:
        return None
    accepted = {
        "https://creativecommons.org/licenses/by/3.0/": ("CC-BY-3.0", "https://creativecommons.org/licenses/by/3.0/"),
        "https://creativecommons.org/licenses/by/4.0/": ("CC-BY-4.0", "https://creativecommons.org/licenses/by/4.0/"),
        "https://creativecommons.org/licenses/by-sa/3.0/": ("CC-BY-SA-3.0", "https://creativecommons.org/licenses/by-sa/3.0/"),
        "https://creativecommons.org/licenses/by-sa/4.0/": ("CC-BY-SA-4.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
        "https://creativecommons.org/publicdomain/zero/1.0/": ("CC0", "https://creativecommons.org/publicdomain/zero/1.0/"),
    }
    return accepted.get(canonical)


def _poster(video, instance):
    thumbs = video.get("thumbnails") or []
    if thumbs and isinstance(thumbs[0], dict):
        url = thumbs[0].get("fileUrl")
        if _safe_url(url, instance):
            return url
    path = str(video.get("thumbnailPath") or "")
    if path.startswith("/") and not path.startswith("//"):
        return instance + path
    return ""


def run(root=".", limit=5, dry_run=False, instances=None):
    if core.requests is None:
        core.log("[peertube] requests package unavailable; skipped.")
        return 2
    target = max(1, min(10, int(limit)))
    max_checks = target * MAX_RESULTS
    hosts = [_instance(x) for x in (instances or DEFAULT_INSTANCES)]
    hosts = list(dict.fromkeys(x for x in hosts if x))
    if not hosts:
        core.log("[peertube] no approved instances configured; no changes.")
        return 0
    feed, existing_ids, existing_titles = core.load_feed(root)
    existing_urls = {str(x.get("videoUrl") or "").strip() for x in feed if isinstance(x, dict)}
    additions, checked = [], 0
    for instance in hosts:
        videos = []
        for term in ("feature film", "full movie", "long-metrage"):
            # Search both PeerTube delivery types. hasWebVideoFiles alone
            # excludes HLS-only uploads, so it cannot discover watch-only titles.
            for media_filter in ("hasWebVideoFiles", "hasHLSFiles"):
                params = urllib.parse.urlencode({
                    "search": term, "count": str(MAX_RESULTS),
                    "start": "0", "sort": "-publishedAt", "nsfw": "false",
                    media_filter: "true",
                })
                payload = _json(instance + "/api/v1/search/videos?" + params, instance)
                found = (payload or {}).get("data") or []
                if isinstance(found, list):
                    videos.extend(found)
        core.log("[peertube] " + instance + " returned " + str(len(videos)) + " search records.")
        seen_video_ids = set()
        for video in videos:
            vid = str(video.get("uuid") or video.get("id") or "") if isinstance(video, dict) else ""
            if not vid or vid in seen_video_ids:
                continue
            seen_video_ids.add(vid)
            if not isinstance(video, dict):
                continue
            checked += 1
            title = core._clean_untrusted(video.get("name") or "", 180).strip()
            year = _year(video)
            try:
                duration = int(video.get("duration") or 0)
            except (TypeError, ValueError):
                duration = 0
            if (not title or year < MIN_YEAR or year > datetime.now(timezone.utc).year or
                    duration < MIN_RUNTIME or video.get("isLive") is True or
                    video.get("blacklisted") is True or
                    core.norm_title(title) in existing_titles or
                    any(w in core._fold_title(title) for w in core.BLOCKED_TITLES)):
                continue
            # Public search responses may omit file metadata; fetch the full
            # public video detail before evaluating its licence and files.
            detail = _json(instance + "/api/v1/videos/" + urllib.parse.quote(vid, safe=""), instance)
            if not detail:
                continue
            lic = _license(detail)
            if not lic:
                continue
            # Downloadable MP4 is preferred when PeerTube explicitly enables
            # downloads and exposes a verified public file. Otherwise accept
            # a public 720p+ HLS playlist for watch-only playback.
            media = None
            stream_only = False
            if detail.get("downloadEnabled") is True:
                media = _best_public_file(detail.get("files"), instance)
                if media and (media["url"] in existing_urls or not _head(media["url"], instance)):
                    media = None
            if not media:
                stream = _best_public_stream(detail.get("streamingPlaylists"), instance)
                if not stream or not _hls_manifest_ok(stream["url"], instance):
                    continue
                media = {"url": stream["url"], "height": stream["height"], "width": 0, "size": 0}
                stream_only = True
            if media["url"] in existing_urls:
                continue
            poster = _poster(detail, instance)
            entry = {
                "addedBy": "ChatGPT", "addedDate": core.today_dhaka(),
                "country": "আন্তর্জাতিক", "description": "PeerTube-এ প্রকাশিত পূর্ণদৈর্ঘ্য ভিডিও; ঘোষিত পুনর্ব্যবহার লাইসেন্স: " + lic[1],
                "genre": "", "industry": "বিশ্ব সিনেমা", "kind": "movie",
                "language": str((detail.get("language") or {}).get("label") or "অজানা")[:40],
                "name": title, "poster": poster, "providerName": "PeerTube (" + urllib.parse.urlparse(instance).hostname + ")",
                "sourceType": "creative_commons", "sourceLicense": lic[0], "licenseUrl": lic[1],
                "width": media["width"], "height": media["height"],
                "resolution": str(media["height"]) + "p", "videoUrl": media["url"],
                "streamOnly": stream_only, "year": year,
            }
            additions.append(entry)
            existing_titles.add(core.norm_title(title))
            existing_urls.add(media["url"])
            core.log("[peertube] verified candidate: " + title + " (" + str(year) + ")")
        if len(additions) >= min(target, MAX_ADDS) or checked >= max_checks:
            break
    if not additions:
        core.log("[peertube] no fully verified new 2010+ feature films; feed unchanged.")
        return 0
    if dry_run:
        core.log("[peertube] DRY RUN — " + str(len(additions)) + " candidate(s); feed not written.")
        return 0
    feed.extend(additions)
    core._write_feed(root, feed, style="pretty")
    core.log("[peertube] added " + str(len(additions)) + " verified movie(s).")
    return 0


def main():
    parser = argparse.ArgumentParser(description="PeerTube CC movie discovery")
    parser.add_argument("--root", default=".")
    parser.add_argument("--limit", type=int, default=5)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    configured = os.environ.get("MOVIEGHAR_PEERTUBE_INSTANCES", "")
    instances = [x.strip() for x in configured.split(",") if x.strip()] if configured else list(DEFAULT_INSTANCES)
    core._RUN_CONTEXT.update({"mode": "peertube-cc-hunt", "root": args.root, "dry_run": args.dry_run})
    try:
        return run(args.root, args.limit, args.dry_run, instances)
    except core.FeedGuardError as exc:
        core.log("[peertube] guarded write refused: " + str(exc))
        return 2


if __name__ == "__main__":
    sys.exit(main())
