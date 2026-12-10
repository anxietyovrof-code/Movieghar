#!/usr/bin/env python3
"""Free AI movie + natok hunt for সিনেমা ঝুলি (public movie site).

Runs on GitHub Actions (free, public repo) on a schedule. It scans the
recent uploads of small lists of VERIFIED official studio YouTube channels,
strictly verifies each candidate, and appends new full movies (--kind movie,
default) or full natoks (--kind natok) to data/feed.json. No Muse tokens
are used.

- Official channels only. Never aggregators / re-uploads.
- Movies: full movies only, 720p+, year >= 2010 (original film year, not
  upload date).
- Natoks: full natoks only, 720p+, upload year >= 2020, at least 15 min
  (full natoks run ~20-60+ min; anything shorter is a clip). No serial
  episodes, no "Best Of"/"Combo" compilations, no web films (films go to
  the movie hunt, never here).
- Optional Gemini API key (env GEMINI_API_KEY) for judgement calls
  (original year, genre, dubbed language, A-rated, clean title) in movie
  mode. Natok mode is rule-based: the upload year is authoritative, so no
  Gemini/Wikipedia year lookup is needed there.
  Without a key it falls back to Wikipedia year lookup + rule-based checks;
  a title whose year cannot be verified is SKIPPED, never guessed.
- Never adds Dohon or Kistimaat (awaiting the user's decision).
- Writes ONLY data/feed.json. Exits 0 even when nothing verifies.
- Never prints the API key.

Usage:
    python3 scripts/free_ai_hunt.py [--root DIR] [--dry-run]
                                   [--limit-per-channel N]
                                   [--kind {movie,natok}]
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
import urllib.parse
from datetime import datetime, timedelta, timezone

try:
    import requests
except ImportError:  # pragma: no cover
    requests = None

FEED_PATH = os.path.join("data", "feed.json")
UA = {"User-Agent": "CinemaJhuliFreeHunt/1.0 (github.com/anxietyovrof-code/Movieghar)"}

# ---------------------------------------------------------------- channels
# Every URL below was verified (2026-12-10) to resolve to the real official
# channel. Bongo Movies' handle is @BongoBDMovies, so its channel-ID URL is
# used. 8 more channels (Goldmines Bollywood/Dishoom/Movies/Housefull/Action/
# Bhojpuri, B4U Movies, Eros Bengali) were verified the same day and added
# 2026-12-10 — each resolves and its recent uploads include full movies.
# If a handle ever stops resolving, the run skips that channel and
# says so in the summary instead of guessing a replacement.
CHANNELS = [
    {"key": "goldmines", "label": "Goldmines", "url": "https://www.youtube.com/@GoldminesTelefilms/videos",
     "expect": "Goldmines", "language": "হিন্দি ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "goldmines-bengali", "label": "Goldmines Bengali", "url": "https://www.youtube.com/@GoldminesBengali/videos",
     "expect": "Goldmines", "language": "বাংলা ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "zee-studios", "label": "Zee Studios", "url": "https://www.youtube.com/@ZeeStudios/videos",
     "expect": "Zee Studios", "language": "হিন্দি", "industry": "বলিউড", "country": "ভারত"},
    {"key": "bongo-movies", "label": "Bongo Movies", "url": "https://www.youtube.com/channel/UCvoC1eVphUAe7a0m-uuoPbg/videos",
     "expect": "Bongo Movies", "language": "বাংলা", "industry": "ঢালিউড", "country": "বাংলাদেশ"},
    {"key": "svf-movies", "label": "SVF Movies", "url": "https://www.youtube.com/@SVFMovies/videos",
     "expect": "SVF", "language": "বাংলা", "industry": "টালিগঞ্জ", "country": "ভারত"},
    {"key": "rajshri", "label": "Rajshri", "url": "https://www.youtube.com/@Rajshri/videos",
     "expect": "Rajshri", "language": "হিন্দি", "industry": "বলিউড", "country": "ভারত"},
    {"key": "shemaroo-movies", "label": "Shemaroo Movies", "url": "https://www.youtube.com/@ShemarooMovies/videos",
     "expect": "Shemaroo", "language": "হিন্দি", "industry": "বলিউড", "country": "ভারত"},
    {"key": "shemaroo-bengali", "label": "Shemaroo Bengali", "url": "https://www.youtube.com/@ShemarooBengali/videos",
     "expect": "Shemaroo", "language": "বাংলা ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "pen-movies", "label": "Pen Movies", "url": "https://www.youtube.com/@PenMovies/videos",
     "expect": "Pen Movies", "language": "হিন্দি ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "ultra", "label": "Ultra Movie Parlour", "url": "https://www.youtube.com/@UltraMovieParlour/videos",
     "expect": "Ultra", "language": "হিন্দি", "industry": "বলিউড", "country": "ভারত"},
    {"key": "aditya-movies", "label": "Aditya Movies", "url": "https://www.youtube.com/@AdityaMovies/videos",
     "expect": "Aditya", "language": "হিন্দি ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "filmrise", "label": "FilmRise Movies", "url": "https://www.youtube.com/@FilmRiseMovies/videos",
     "expect": "FilmRise", "language": "ইংরেজি", "industry": "হলিউড", "country": "আমেরিকা"},
    {"key": "goldmines-bollywood", "label": "Goldmines Bollywood", "url": "https://www.youtube.com/@goldminesbollywood/videos",
     "expect": "Goldmines", "language": "হিন্দি", "industry": "বলিউড", "country": "ভারত"},
    {"key": "goldmines-dishoom", "label": "Goldmines Dishoom", "url": "https://www.youtube.com/@goldminesdishoom/videos",
     "expect": "Goldmines", "language": "হিন্দি ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "goldmines-movies", "label": "Goldmines Movies", "url": "https://www.youtube.com/@goldmineshindi/videos",
     "expect": "Goldmines", "language": "হিন্দি ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "goldmines-housefull", "label": "Goldmines Housefull", "url": "https://www.youtube.com/@goldmineshousefull/videos",
     "expect": "Goldmines", "language": "হিন্দি ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "goldmines-action", "label": "Goldmines Action", "url": "https://www.youtube.com/@goldminesactionmovies/videos",
     "expect": "Goldmines", "language": "হিন্দি ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "goldmines-bhojpuri", "label": "Goldmines Bhojpuri", "url": "https://www.youtube.com/@GoldminesBhojpuri/videos",
     "expect": "Goldmines", "language": "ভোজপুরি ডাবড", "industry": "বলিউড", "country": "ভারত"},
    {"key": "b4u-movies", "label": "B4U Movies", "url": "https://www.youtube.com/@B4UMovies/videos",
     "expect": "B4U", "language": "হিন্দি", "industry": "বলিউড", "country": "ভারত"},
    {"key": "eros-bengali", "label": "Eros Bengali", "url": "https://www.youtube.com/@erosuniversebengali/videos",
     "expect": "Eros", "language": "বাংলা", "industry": "টালিগঞ্জ", "country": "ভারত"},
]

BLOCKED_TITLES = ("dohon", "kistimaat", "দোহন", "কিস্তিমাত")

# Words that mark a video as NOT a full movie. Checked against the
# lower-cased title (Bengali + English).
SKIP_WORDS = [
    "trailer", "teaser", "promo", "song", "scene", "clip", "short",
    "behind the scenes", "interview", "best of", "lyrical", "video song",
    "audio song", "first look", "motion poster", "sneak peek", "making of",
    "funny scene", "comedy scene", "action scene", "trailer launch",
    "episode", "serial", "web series", "season", "audition", "reels",
    "birthday special", "special collection", "jukebox", "all songs",
    "compilation", "countdown", "tribute", "top 10", "top 5",
    "all movies", "movie collection", "best movies", "superhit movies",
    "action movies", "comedy movies",
    "ট্রেলার", "টিজার", "গান", "ক্লিপ", "প্রোমো", "দৃশ্য", "শর্ট", "পর্ব",
]
PART_RE = re.compile(r"\bpart\s*\d+\b", re.I)

DUBBED_PATTERNS = [
    (r"hindi dubbed|hindi dub|हिंदी डब|हिन्दी डब", "হিন্দি ডাবড"),
    (r"bengali dubbed|bangla dubbed|bengali dub|বাংলা ডাব", "বাংলা ডাবড"),
    (r"urdu dubbed|urdu dub", "উর্দু ডাবড"),
]

# Original-language -> (industry, country) for Wikipedia lookups.
LANG_MAP = {
    "telugu": ("টলিউড", "ভারত"), "tamil": ("কলিউড", "ভারত"),
    "hindi": ("বলিউড", "ভারত"), "kannada": ("কন্নড়", "ভারত"),
    "malayalam": ("মলিউড", "ভারত"), "marathi": ("মারাঠি", "ভারত"),
    "punjabi": ("পাঞ্জাবি", "ভারত"), "odia": ("ওড়িয়া", "ভারত"),
    "assamese": ("অসমীয়া", "ভারত"), "gujarati": ("গুজরাটি", "ভারত"),
    "english": ("হলিউড", "আমেরিকা"), "nepali": ("নেপালি", "নেপাল"),
    "chinese": ("চীনা", "চীন"), "korean": ("কোরিয়ান", "দক্ষিণ কোরিয়া"),
    "turkish": ("তুর্কি", "তুরস্ক"), "urdu": ("পাকিস্তানি", "পাকিস্তান"),
}

MIN_DURATION_S = 70 * 60  # full movie: at least 70 minutes
MIN_YEAR = 2010

# ---------------------------------------------------------------- natoks
# Watched natok channels (official only, verified 2026-12-10 by channel ID —
# never guessed). Same verification standard as the natok-auto-sync job:
# uploader must match, full natok only, 720p+, upload year >= 2020.
NATOK_CHANNELS = [
    {"key": "deepto-natok", "label": "Deepto Natok",
     "url": "https://www.youtube.com/channel/UCVlUfN0sAILHcqgtWSxEPRg/videos",
     "expect": "Deepto Natok"},
    {"key": "gaanchill-drama", "label": "Gaanchill Drama & Cinema",
     "url": "https://www.youtube.com/channel/UC7OMFS5E44iESIiYBt9xUzg/videos",
     "expect": "Gaanchill Drama & Cinema"},
    {"key": "cd-choice-drama", "label": "CD CHOICE Drama",
     "url": "https://www.youtube.com/channel/UCfjRxz-HBz_BhL_GpVJgRLg/videos",
     "expect": "CD CHOICE Drama"},
    {"key": "maasranga-drama", "label": "Maasranga Drama",
     "url": "https://www.youtube.com/channel/UCGSWnwv4-V3sD6x9Ezd3yNw/videos",
     "expect": "Maasranga Drama"},
    {"key": "banglavision-drama", "label": "Banglavision DRAMA",
     "url": "https://www.youtube.com/channel/UCsr6QVeLlkitleHoS0T4IxQ/videos",
     "expect": "Banglavision DRAMA"},
    {"key": "rtv-drama", "label": "Rtv Drama",
     "url": "https://www.youtube.com/channel/UC2PvBto6gvSLVub6CdwaivA/videos",
     "expect": "Rtv Drama"},
    {"key": "bongo-dramas", "label": "Bongo Dramas",
     "url": "https://www.youtube.com/channel/UCOYO3aGLstUQQEGsy8PHU-g/videos",
     "expect": "Bongo Dramas"},
    {"key": "eagle-bangla-natok", "label": "Eagle Bangla Natok",
     "url": "https://www.youtube.com/channel/UCKRdwLxk_hBeiziMdNxDuoA/videos",
     "expect": "Eagle Bangla Natok"},
    {"key": "eagle-premier-station", "label": "Eagle Premier Station",
     "url": "https://www.youtube.com/channel/UCTJwrpjIWnQUhSXHgsIZPpw/videos",
     "expect": "Eagle Premier Station"},
    {"key": "cinemawala", "label": "CINEMAWALA",
     "url": "https://www.youtube.com/channel/UCzUpRdOwrILcg6c6dKxPr0g/videos",
     "expect": "CINEMAWALA"},
]

# Extra reject words for natoks, on top of SKIP_WORDS (which already covers
# trailer/teaser/promo/song/scene/clip/episode/serial/series/season/
# best of/পর্ব). Web films and YouTube Films are films, not natoks —
# they belong to the movie hunt, never here.
NATOK_SKIP_WORDS = [
    "web film", "youtube film", "full film", "full movie", "combo",
    "ধারাবাহিক", "coming soon", "prank", "vlog", "reaction",
]
EP_RE = re.compile(r"\bep\.?\s*\d+\b", re.I)

MIN_NATOK_DURATION_S = 15 * 60  # full natok: at least 15 min (typically 20-60+)
MIN_NATOK_YEAR = 2020  # upload year; no natoks below 2020 (user rule)

GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"]


# ---------------------------------------------------------------- helpers
def log(msg):
    print(msg, flush=True)


def norm_title(t):
    t = unicodedata.normalize("NFKC", t or "").lower()
    t = re.sub(r"[^a-z0-9\u0980-\u09ff ]", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def today_dhaka():
    return (datetime.now(timezone.utc) + timedelta(hours=6)).strftime("%Y-%m-%d")


def find_ytdlp():
    """yt-dlp as a command: prefer the binary, else `python3 -m yt_dlp`."""
    exe = shutil.which("yt-dlp")
    if exe:
        return [exe]
    if shutil.which("python3"):
        return [sys.executable, "-m", "yt_dlp"]
    return None


def run_ytdlp(args, timeout=180):
    """Run yt-dlp, return (returncode, stdout, stderr)."""
    base = find_ytdlp()
    if not base:
        return None, "", "yt-dlp not found"
    try:
        p = subprocess.run(base + args, capture_output=True, text=True,
                           timeout=timeout)
        return p.returncode, p.stdout, p.stderr
    except subprocess.TimeoutExpired:
        return -1, "", "yt-dlp timed out"


def http_get(url, timeout=20):
    if requests is None:
        return None
    try:
        return requests.get(url, headers=UA, timeout=timeout)
    except Exception as e:  # noqa: BLE001 - network must never crash a run
        log(f"  [http] {url[:80]} failed: {e}")
        return None


def http_head_ok(url, timeout=15):
    if requests is None:
        return False
    try:
        r = requests.head(url, headers=UA, timeout=timeout, allow_redirects=True)
        return r.status_code == 200
    except Exception:  # noqa: BLE001
        return False


# ---------------------------------------------------------------- YouTube
def channel_recent_videos(ch, limit):
    """Flat list of a channel's recent uploads. Returns list of dicts
    {id, title} or None if the channel cannot be read at all."""
    args = ["--quiet", "--no-warnings", "--flat-playlist",
            "--playlist-end", str(limit),
            "--print", "%(id)s\t%(title)s", ch["url"]]
    rc, out, err = run_ytdlp(args)
    if rc != 0 or not out.strip():
        # Retry once with the Android player client (often bypasses blocks).
        args2 = ["--quiet", "--no-warnings", "--flat-playlist",
                 "--playlist-end", str(limit),
                 "--extractor-args", "youtube:player_client=android",
                 "--print", "%(id)s\t%(title)s", ch["url"]]
        rc, out, err = run_ytdlp(args2)
    if rc != 0 or not out.strip():
        log(f"  [warn] cannot read {ch['label']}: {(err or '').strip()[:160]}")
        return None
    videos = []
    for line in out.strip().splitlines():
        if "\t" not in line:
            continue
        vid, title = line.split("\t", 1)
        videos.append({"id": vid.strip(), "title": title.strip()})
    return videos


def video_metadata(vid):
    """Full metadata for one video via yt-dlp --dump-json. None on failure."""
    url = f"https://www.youtube.com/watch?v={vid}"
    args = ["--quiet", "--no-warnings", "--dump-json", "--no-download",
            "--no-playlist", url]
    rc, out, err = run_ytdlp(args, timeout=120)
    if rc != 0 or not out.strip():
        args2 = ["--quiet", "--no-warnings", "--dump-json", "--no-download",
                 "--no-playlist",
                 "--extractor-args", "youtube:player_client=android", url]
        rc, out, err = run_ytdlp(args2, timeout=120)
    if rc != 0 or not out.strip():
        return None
    try:
        return json.loads(out)
    except json.JSONDecodeError:
        return None


def oembed_author(vid):
    """(status, author_name) from YouTube oEmbed. 200 + author = embeddable."""
    url = ("https://www.youtube.com/oembed?url="
           f"https://www.youtube.com/watch?v={vid}&format=json")
    r = http_get(url, timeout=20)
    if r is None:
        return None, None
    if r.status_code != 200:
        return r.status_code, None
    try:
        return 200, r.json().get("author_name")
    except ValueError:
        return 200, None


def best_poster(vid):
    """Best YouTube thumbnail that actually exists (HEAD-checked)."""
    for variant in ("maxresdefault", "sddefault", "hqdefault", "mqdefault"):
        url = f"https://i.ytimg.com/vi/{vid}/{variant}.jpg"
        if http_head_ok(url):
            return url
    return None


def looks_like_clip(title):
    t = (title or "").lower()
    if any(w in t for w in SKIP_WORDS):
        return True
    if PART_RE.search(t):
        return True
    return False


def looks_like_natok_clip(title):
    """Natok version: SKIP_WORDS + natok extras + EP numbers."""
    if looks_like_clip(title):
        return True
    t = (title or "").lower()
    if any(w in t for w in NATOK_SKIP_WORDS):
        return True
    if EP_RE.search(t):
        return True
    return False


def clean_natok_name(title):
    """Clean a natok title: reuse the movie cleaner, then strip natok
    descriptor words (Full Natok / Bangla Natok / নাটক / Drama ...).
    Natok titles separate the name from the Bengali name / cast /
    director with " | " or " l " (lowercase L) — keep only the first
    segment, so "Kajoler Din Ratri l কাজলের দিনরাত্রি l ..." becomes
    "Kajoler Din Ratri" (the shape the natok sync already uses)."""
    t = title or ""
    t = t.split("|")[0]
    t = re.split(r"\s+l\s+", t, maxsplit=1)[0]
    t = clean_name(t)
    for junk in ("full natok", "bangla natok", "bangla drama", "new natok",
                 "latest natok", "natok", "নাটক", "drama", "full drama"):
        t = re.sub(rf"\b{re.escape(junk)}\b", " ", t, flags=re.I)
    t = re.sub(r"\s+", " ", t).strip(" -:·•'")
    return t or title


def detect_dubbed(text):
    t = (text or "").lower()
    for pat, lang in DUBBED_PATTERNS:
        if re.search(pat, t):
            return lang
    return None


def name_match(a, b):
    """True if two channel names match ignoring spaces/case.

    YouTube's canonical name is often 'ZeeStudios' while oEmbed/metadata
    may spell it 'Zee Studios' — compare with spaces removed.
    """
    norm = lambda s: re.sub(r"\s+", "", (s or "").lower())
    na, nb = norm(a), norm(b)
    return bool(na and nb) and (na in nb or nb in na)


def clean_name(title):
    """Best-effort cleanup of a messy YouTube title into a film name.
    Gemini (when a key is set) returns a cleaner title and wins over this."""
    t = title or ""
    t = t.split("|")[0]  # drop " | cast, ..." tails
    t = re.sub(r"\([^)]*\)", " ", t)  # drop (HD), (2024), (Hindi Dubbed) ...
    t = re.sub(r"\[[^\]]*\]", " ", t)
    # Drop emojis / symbols. Keep letters AND combining marks (Bengali and
    # Devanagari vowel signs are marks, not letters — isalnum() alone
    # would mangle words like ভালোবাসা or कृष्णा), digits, spaces.
    t = "".join(c for c in t
                if unicodedata.category(c)[0] in "LM"
                or c.isdigit() or c in " -'")
    # Descriptor-first titles: "90s Superhit Action Movie - Trimurti" ->
    # "Trimurti". If the text before the last " - " is mostly descriptors
    # and the last segment is short, keep the last segment.
    if " - " in t:
        parts = [p.strip() for p in t.split(" - ") if p.strip()]
        if len(parts) >= 2:
            head, tail = " ".join(parts[:-1]), parts[-1]
            if (1 <= len(tail.split()) <= 4 and re.search(
                    r"\b(movie|superhit|blockbuster|action|comedy|thriller|"
                    r"drama|90s|80s|70s|new|latest|full)\b", head, re.I)):
                t = tail
    for junk in ("full movie", "full hindi movie", "hindi dubbed",
                 "bengali dubbed", "bangla dubbed", "urdu dubbed",
                 "hindi dub", "bengali dub", "urdu dub", "full movie hd",
                 "watch online", "superhit", "blockbuster"):
        t = re.sub(rf"\b{re.escape(junk)}\b", " ", t, flags=re.I)
    t = re.sub(r"\b(4k|hd|1080p|720p)\b", " ", t, flags=re.I)
    # Drop trailing genre words left over from titles like
    # "WALTER Sibi Sathyaraj Action" -> "WALTER Sibi Sathyaraj".
    t = re.sub(r"(?:\s+(?:action|comedy|thriller|drama|romance|horror|"
               r"sci-?fi|crime|adventure))+\s*$", "", t, flags=re.I)
    t = re.sub(r"\s+", " ", t).strip(" -:·•'")
    return t or title


# ---------------------------------------------------------------- Wikipedia
def _wiki_summary_extract(page_title):
    """(year, language, extract) from one Wikipedia summary, or (None, None, "").

    Year is accepted ONLY from strict film patterns ('is a YYYY ... film',
    '(YYYY film)', 'released in/on YYYY') — never from a loose year
    mentioned anywhere in the text, so actor pages can't fake a film year.
    Years before 2010 are returned too (the caller rejects them with a
    clear reason instead of 'unverifiable').
    """
    q = urllib.parse.quote(page_title)
    r = http_get(f"https://en.wikipedia.org/api/rest_v1/page/summary/{q}", timeout=20)
    if r is None or r.status_code != 200:
        return None, None, ""
    try:
        extract = r.json().get("extract") or ""
    except ValueError:
        return None, None, ""
    if not extract:
        return None, None, ""
    year = None
    for pat in (r"is a (\d{4})", r"\((\d{4}) film\)",
                r"released (?:in|on)[^0-9]{0,20}(\d{4})"):
        m = re.search(pat, extract)
        if m and 1900 <= int(m.group(1)) <= 2026:
            year = int(m.group(1))
            break
    lang = None
    m = re.search(r"(\w+)-language", extract)
    if m:
        lang = m.group(1).lower()
    return year, lang, extract


def _wiki_search(query, limit=3):
    sq = urllib.parse.quote(query)
    r = http_get("https://en.wikipedia.org/w/api.php?action=query&list=search"
                 f"&srsearch={sq}&format=json&srlimit={limit}", timeout=20)
    if r is None:
        return []
    try:
        return r.json().get("query", {}).get("search", [])
    except ValueError:
        return []


def _film_like_hit(hit_title, query_first_word, query):
    """A search hit is usable only if it looks like a film article:
    'Title (YYYY film)' / 'Title (film)', or its title equals the query,
    or its first word matches the queried title's first word and 'film'
    is in the title (actor/director pages are rejected)."""
    t = (hit_title or "").strip()
    if re.search(r"\(\d{4} film\)", t) or re.search(r"\(film\)", t):
        return True
    if _norm(t) == _norm(query):
        return True
    first = t.split()[0].lower() if t.split() else ""
    return first == (query_first_word or "").lower() and "film" in t.lower()


def _norm(s):
    return re.sub(r"\s+", " ", (s or "").strip().lower())


def _film_name_of(hit_title):
    return re.sub(r"\s*\(\d{4} film\)\s*$|\s*\(film\)\s*$", "",
                  (hit_title or "").strip())


STOPWORDS = {"the", "and", "for", "with", "from", "that", "this",
             "into", "over", "under", "film", "movie", "full", "part"}


def _mentions(extract, words):
    """True if the extract mentions any of the words as WHOLE words.

    Only meaningful words count (4+ letters, not a stopword): substring
    matching once let the word 'the' confirm a wrong film
    ('Christmas Lights' for 'Clash of The Santas').
    """
    e = (extract or "").lower()
    for w in words:
        w = (w or "").strip().lower()
        if len(w) < 4 or w in STOPWORDS:
            continue
        if re.search(rf"\b{re.escape(w)}\b", e):
            return True
    return False


def wiki_lookup(title):
    """Return (year, language) for a film title via Wikipedia, or (None, None).

    Tries the cleaned title, then its first two words. YouTube titles carry
    actor names and junk, so the short forms are what actually match the
    film article ('WALTER Sibi Sathyaraj Action' -> 'WALTER film' ->
    'Walter (2020 film)').

    A shortened match is accepted only if the article text mentions one of
    the extra words (actor, etc.) — otherwise 'Anjaan Raahen' would falsely
    match the unrelated film 'Anjaan (2014 film)'. There is deliberately NO
    single-word fallback for multi-word titles: it matches unrelated films
    that share a first word.
    """
    if requests is None:
        return None, None
    words = [w for w in (title or "").split() if w]
    if not words:
        return None, None
    full = " ".join(words)
    queries = [full]
    if len(words) >= 3:
        queries.append(" ".join(words[:2]))
    for qi, q in enumerate(queries):
        qwords = q.split()
        dropped = [w for w in words
                   if w.lower() not in [x.lower() for x in qwords]]
        # (a) direct film page, e.g. "Walter (film)"
        year, lang, extract = _wiki_summary_extract(q + " (film)")
        if year and (qi == 0 or _mentions(extract, dropped)):
            return year, lang
        # (b) search hits
        for hit in _wiki_search(q + " film"):
            ht = hit.get("title", "")
            if not _film_like_hit(ht, words[0], q):
                continue
            fname = _film_name_of(ht)
            year, lang, extract = _wiki_summary_extract(ht)
            if not year:
                continue
            if _norm(fname) == _norm(q):
                # Exact title match; shortened queries still need the
                # article to mention a dropped word as confirmation.
                if qi == 0 or _mentions(extract, dropped):
                    return year, lang
            else:
                # Film name is shorter than the query (actor words etc.):
                # the article must mention one of the extra words.
                extra = [w for w in qwords if w.lower() not in fname.lower()]
                if extra and _mentions(extract, extra):
                    return year, lang
    return None, None


# ---------------------------------------------------------------- Gemini
def gemini_judge(api_key, title, channel_label, description):
    """Ask Gemini to judge one candidate. Returns a dict or None on any
    failure (the caller then falls back to rule-based checks)."""
    if requests is None or not api_key:
        return None
    prompt = (
        "You check a YouTube upload for a movie site. Reply with JSON only, "
        "no other text, exactly this shape: "
        '{"full_movie": true/false, "original_year": 2010-2026 or null, '
        '"genre": "Action"/"Drama"/"Thriller"/"Comedy"/"Romance"/"Horror"/'
        '"Sci-Fi"/"Documentary"/"Family"/"Animation"/"Mystery"/"Fantasy"/'
        '"War"/"Western"/"Crime" or "", "clean_title": "film name" or "", '
        '"dubbed_language": "hindi"/"bengali"/"urdu"/null, '
        '"a_rated": true/false, "is_telefilm": true/false}. '
        "full_movie is true ONLY if this is one complete feature film "
        "(not a trailer, clip, song, scene, compilation or serial episode). "
        "original_year is the year the film itself was first released, "
        "NOT the upload year. a_rated is true only if the film is "
        "certified A (adults only) in India or R/NC-17 equivalent. "
        f"Title: {title!r}. Channel: {channel_label}. "
        f"Description (first 400 chars): {(description or '')[:400]!r}."
    )
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0,
                                 "responseMimeType": "application/json"}}
    headers = {"x-goog-api-key": api_key, "Content-Type": "application/json"}
    for model in GEMINI_MODELS:
        url = ("https://generativelanguage.googleapis.com/v1beta/models/"
               f"{model}:generateContent")
        try:
            r = requests.post(url, headers=headers, json=body, timeout=60)
        except Exception as e:  # noqa: BLE001
            log(f"  [gemini] {model} request failed: {e}")
            continue
        if r.status_code != 200:
            log(f"  [gemini] {model} HTTP {r.status_code}")
            continue
        try:
            text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
            text = re.sub(r"^```(?:json)?", "", text.strip())
            text = re.sub(r"```$", "", text.strip())
            data = json.loads(text)
            if isinstance(data, dict) and "full_movie" in data:
                return data
        except (ValueError, KeyError, IndexError, TypeError) as e:
            log(f"  [gemini] {model} bad reply: {e}")
            continue
    return None


# ---------------------------------------------------------------- main hunt
def load_feed(root):
    path = os.path.join(root, FEED_PATH)
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    ids = {e.get("youtubeId") for e in data if e.get("youtubeId")}
    titles = {norm_title(e.get("name") or e.get("title") or "") for e in data}
    return data, ids, titles


def verify_and_build(vid, title, ch, meta, existing_ids, existing_titles,
                     api_key, gemini_on):
    """Strict verification. Returns (entry or None, reason string)."""
    if vid in existing_ids:
        return None, "already in feed (id)"
    if norm_title(title) in existing_titles:
        return None, "already in feed (title)"
    low = (title or "").lower()
    if any(b in low for b in BLOCKED_TITLES):
        return None, "blocked title (Dohon/Kistimaat)"
    if looks_like_clip(title):
        return None, "looks like clip/trailer/song/scene/episode"
    if not meta:
        return None, "yt-dlp metadata failed"

    # --- channel must match the watched official channel
    canon = meta.get("channel") or meta.get("uploader") or ""
    if not name_match(ch["expect"], canon):
        return None, f"channel mismatch ({canon!r})"
    if meta.get("is_live"):
        return None, "live stream, not a movie"
    age = meta.get("age_limit")
    if age:
        return None, f"age-restricted (age_limit={age})"
    if meta.get("playable_in_embed") is False:
        return None, "not embeddable"

    # --- full-length + quality
    dur = meta.get("duration") or 0
    if not dur:
        return None, "no duration info (short or unreadable)"
    if dur < MIN_DURATION_S:
        return None, f"too short ({dur // 60} min < 70 min)"
    heights = [f.get("height") or 0 for f in meta.get("formats") or []]
    if heights and max(heights) < 720:
        return None, f"max height {max(heights)}p < 720p"

    # --- oEmbed: 200 + official author name
    status, author = oembed_author(vid)
    if status != 200:
        return None, f"oEmbed HTTP {status}"
    if author and not name_match(ch["expect"], author):
        return None, f"oEmbed author mismatch ({author!r})"

    desc = meta.get("description") or ""
    text = f"{title} {desc}"

    # --- Gemini judgement (optional), then Wikipedia / release_year fallback
    judge = None
    if gemini_on:
        judge = gemini_judge(api_key, title, ch["label"], desc)
    year, year_src = None, None
    wiki_lang = None
    genre = ""
    dubbed = detect_dubbed(text)
    a_rated = False
    # Telefilm is judged from the TITLE only: channel descriptions are full
    # of keyword tags and a stray 'telefilm' there once mis-tagged a movie.
    is_telefilm = bool(re.search(r"telefilm|টেলিফিল্ম", title, re.I))
    name = clean_name(title)
    if judge:
        if judge.get("full_movie") is False:
            return None, "Gemini: not a full movie"
        y = judge.get("original_year")
        if isinstance(y, int) and MIN_YEAR <= y <= 2026:
            year, year_src = y, "gemini"
        g = (judge.get("genre") or "").strip()
        if g:
            genre = g
        dl = judge.get("dubbed_language")
        if dl == "hindi":
            dubbed = "হিন্দি ডাবড"
        elif dl == "bengali":
            dubbed = "বাংলা ডাবড"
        elif dl == "urdu":
            dubbed = "উর্দু ডাবড"
        if judge.get("a_rated") is True:
            a_rated = True
        if judge.get("is_telefilm") is True:
            is_telefilm = True
        ct = (judge.get("clean_title") or "").strip()
        if ct:
            name = ct
    if year is None:
        wy, wlang = wiki_lookup(name)
        if wy:
            # Pre-2010 years are kept so the caller below rejects them
            # with a clear 'film year YYYY < 2010' reason.
            year, year_src = wy, "wikipedia"
            wiki_lang = wlang
    if year is None:
        ry = meta.get("release_year")
        if isinstance(ry, int) and MIN_YEAR <= ry <= 2026:
            year, year_src = ry, "youtube release_year"
    if year is None:
        return None, "year unverifiable (>= 2010 film year not found)"
    if year < MIN_YEAR:
        return None, f"film year {year} < 2010"

    # --- language / industry / country
    language = dubbed or ch["language"]
    industry, country = ch["industry"], ch["country"]
    if year_src == "wikipedia" and wiki_lang and wiki_lang in LANG_MAP:
        industry, country = LANG_MAP[wiki_lang]
        if wiki_lang == "bengali":
            # Dhaka vs Kolkata: trust the channel's home country.
            industry = "ঢালিউড" if country == "বাংলাদেশ" else "টালিগঞ্জ"
    if is_telefilm:
        kind, genre = "natok", "Telefilm"
        language, industry, country = "বাংলা", "ঢালিউড", "বাংলাদেশ"
    else:
        kind = "movie"

    poster = best_poster(vid)
    if not poster:
        return None, "no usable poster thumbnail"

    entry = {
        "addedDate": today_dhaka(),
        "country": country,
        "description": (f"{ch['label']}-এর অফিসিয়াল YouTube চ্যানেলের "
                        "ফ্রি ফুল মুভি — সরাসরি YouTube প্লেয়ারেই চলবে।"),
        "genre": genre,
        "industry": industry,
        "kind": kind,
        "language": language,
        "name": name,
        "poster": poster,
        "providerName": f"{ch['label']} (Official)",
        "videoUrl": "",
        "year": year,
        "youtubeId": vid,
    }
    if a_rated and kind == "movie":
        entry["aRated"] = True
    return entry, f"OK (year {year} via {year_src})"


def verify_and_build_natok(vid, title, ch, meta, existing_ids,
                           existing_titles):
    """Strict natok verification (same standard as the natok-auto-sync job).
    Returns (entry or None, reason string). Reuses the shared helpers:
    channel match, oEmbed, poster HEAD-check, duration/quality gates.
    No Gemini/Wikipedia needed — the upload year is authoritative."""
    if vid in existing_ids:
        return None, "already in feed (id)"
    if norm_title(title) in existing_titles:
        return None, "already in feed (title)"
    low = (title or "").lower()
    if any(b in low for b in BLOCKED_TITLES):
        return None, "blocked title (Dohon/Kistimaat)"
    if looks_like_natok_clip(title):
        return None, "looks like clip/trailer/song/serial episode/compilation/web film"
    if not meta:
        return None, "yt-dlp metadata failed"

    # --- channel must match the watched official channel
    canon = meta.get("channel") or meta.get("uploader") or ""
    if not name_match(ch["expect"], canon):
        return None, f"channel mismatch ({canon!r})"
    if meta.get("is_live"):
        return None, "live stream, not a natok"
    age = meta.get("age_limit")
    if age:
        return None, f"age-restricted (age_limit={age})"
    if meta.get("playable_in_embed") is False:
        return None, "not embeddable"

    # --- full-length + quality (natoks run ~20-60+ min; <15 min is a clip)
    dur = meta.get("duration") or 0
    if not dur:
        return None, "no duration info (short or unreadable)"
    if dur < MIN_NATOK_DURATION_S:
        return None, f"too short ({dur // 60} min < 15 min)"
    heights = [f.get("height") or 0 for f in meta.get("formats") or []]
    if heights and max(heights) < 720:
        return None, f"max height {max(heights)}p < 720p"

    # --- oEmbed: 200 + official author name
    status, author = oembed_author(vid)
    if status != 200:
        return None, f"oEmbed HTTP {status}"
    if author and not name_match(ch["expect"], author):
        return None, f"oEmbed author mismatch ({author!r})"

    # --- upload year >= 2020 (natok year rule; upload year, not film year)
    year = None
    ud = meta.get("upload_date") or ""
    if isinstance(ud, str) and len(ud) >= 4 and ud[:4].isdigit():
        year = int(ud[:4])
    if year is None:
        ry = meta.get("release_year")
        if isinstance(ry, int) and 1900 <= ry <= 2026:
            year = ry
    if year is None:
        return None, "upload year unverifiable"
    if year < MIN_NATOK_YEAR:
        return None, f"upload year {year} < 2020"

    poster = best_poster(vid)
    if not poster:
        return None, "no usable poster thumbnail"

    entry = {
        "addedDate": today_dhaka(),
        "country": "বাংলাদেশ",
        "description": (f"{ch['label']}-এর অফিসিয়াল YouTube চ্যানেলের "
                        "ফ্রি ফুল নাটক — সরাসরি YouTube প্লেয়ারেই চলবে।"),
        "genre": "Drama",
        "industry": "ঢালিউড",
        "kind": "natok",
        "language": "বাংলা",
        "name": clean_natok_name(title),
        "poster": poster,
        "providerName": f"{ch['label']} (Official)",
        "videoUrl": "",
        "year": year,
        "youtubeId": vid,
    }
    # addedDate is only for the 'newest' sort; natoks never appear in
    # Trending (Trending is movies-only) and only on the Natok tab.
    return entry, f"OK (upload year {year})"


def main():
    ap = argparse.ArgumentParser(
        description="Free AI movie/natok hunt for সিনেমা ঝুলি")
    ap.add_argument("--root", default=".", help="repo checkout root (default: .)")
    ap.add_argument("--dry-run", action="store_true",
                    help="check everything but do not write data/feed.json")
    ap.add_argument("--limit-per-channel", type=int, default=9)
    ap.add_argument("--kind", choices=["movie", "natok"], default="movie",
                    help="hunt full movies (default) or full natoks")
    args = ap.parse_args()

    if requests is None:
        log("ERROR: the 'requests' package is required (pip install requests)")
        return 2
    if not find_ytdlp():
        log("ERROR: yt-dlp is required (pip install yt-dlp)")
        return 2

    is_natok = args.kind == "natok"
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    gemini_on = bool(api_key) and not is_natok
    log(f"Free AI {'natok' if is_natok else 'movie'} hunt — "
        f"Gemini {'ON' if gemini_on else 'OFF (Wikipedia fallback)' if not is_natok else 'OFF (upload-year rule)'}")
    if not gemini_on and not is_natok:
        log("NOTE: no GEMINI_API_KEY set. Years come from Wikipedia; "
            "genre stays blank when unverifiable; titles are cleaned by rules.")

    feed, existing_ids, existing_titles = load_feed(args.root)
    log(f"Feed loaded: {len(feed)} entries, {len(existing_ids)} YouTube IDs")

    added, skipped = [], []
    seen_this_run = set()
    if is_natok:
        ordered = NATOK_CHANNELS
    else:
        # Dubbed-first priority: sort channels so dubbed families go first.
        dubbed_keys = {"goldmines", "goldmines-bengali", "pen-movies",
                       "aditya-movies", "shemaroo-bengali",
                       "goldmines-dishoom", "goldmines-movies",
                       "goldmines-housefull", "goldmines-action",
                       "goldmines-bhojpuri"}
        ordered = sorted(CHANNELS,
                         key=lambda c: 0 if c["key"] in dubbed_keys else 1)

    for ch in ordered:
        log(f"\n== {ch['label']} ({ch['url']})")
        videos = channel_recent_videos(ch, args.limit_per_channel)
        if videos is None:
            skipped.append((ch["label"], "channel unreadable"))
            continue
        log(f"  recent uploads: {len(videos)}")
        for v in videos:
            vid, title = v["id"], v["title"]
            if vid in seen_this_run:
                continue
            seen_this_run.add(vid)
            if vid in existing_ids:
                skipped.append((title, "already in feed"))
                log(f"  - skip {title[:70]} — already in feed")
                continue
            clip_check = looks_like_natok_clip if is_natok else looks_like_clip
            if clip_check(title):
                skipped.append((title, "clip/trailer/song/scene/episode"))
                log(f"  - skip {title[:70]} — clip/trailer/song/scene/episode")
                continue
            if any(b in title.lower() for b in BLOCKED_TITLES):
                skipped.append((title, "blocked title"))
                log(f"  - skip {title[:70]} — blocked title")
                continue
            meta = video_metadata(vid)
            if is_natok:
                entry, reason = verify_and_build_natok(
                    vid, title, ch, meta, existing_ids, existing_titles)
            else:
                entry, reason = verify_and_build(
                    vid, title, ch, meta, existing_ids, existing_titles,
                    api_key, gemini_on)
            if entry:
                added.append(entry)
                existing_ids.add(vid)
                existing_titles.add(norm_title(entry["name"]))
                log(f"  + ADD {entry['name']} ({entry['year']}) "
                    f"[{entry['language']}] — {reason}")
            else:
                skipped.append((title, reason))
                log(f"  - skip {title[:70]} — {reason}")

    log(f"\n==== SUMMARY: {len(added)} new, {len(skipped)} skipped ====")
    for e in added:
        log(f"  ADD: {e['name']} ({e['year']}) {e['language']} "
            f"{e['providerName']} {e['youtubeId']}")
    if args.dry_run:
        log("DRY RUN — data/feed.json was NOT modified.")
        return 0
    if not added:
        log("Nothing new verified — feed unchanged.")
        return 0
    path = os.path.join(args.root, FEED_PATH)
    feed.extend(added)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(feed, f, ensure_ascii=False, indent=2)
        f.write("\n")
    log(f"Wrote {len(added)} new entries to {path} "
        f"(total now {len(feed)}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
