# ফ্রি এআই গাইড — মুভিঘর (Movieghar)
# Free AI Guide — junk/news-provider mistakes must never happen again

Owner order, 2026-12-13: "এগুলো যাতে ভুল না হয় সেই গাইড তৈরি করে দাও"
(Make a guide so these mistakes never happen.)

This guide is **enforced in code** in `scripts/free_ai_hunt.py`, not just
written here. If this document and the code ever disagree, the code gate
wins and this document must be fixed to match.

## কী ভুল হয়েছিল / What went wrong (2026-12-13)

একটা অস্কার শর্টের কারণে Guardian / New Yorker / LA Times / NYT Opinion-এর
মতো খবরের চ্যানেলকে এআই "নাটক প্রোভাইডার" ভেবে বসেছিল। ফলে ৯৪টা
খবর/অপিনিয়ন ভিডিও নাটক ট্যাবে ঢুকে যায়। সরানোর পরও পুরনো ফিড-স্ন্যাপশট
union-merge হয়ে ১০০টা জাঙ্ক আবার ফিরে আসে।

One mis-filed Oscar short made news channels look like natok providers;
94 news/opinion videos flooded the Natok tab, and after removal a stale
snapshot union-merged 100 junk entries back in.

## কড়া নিয়ম / Hard rules

1. **খবরের চ্যানেল কখনো VOD প্রোভাইডার নয়।**
   News / opinion / newspaper / wire channels (Guardian, New Yorker,
   New York Times, LA Times, BBC, CNN, Al Jazeera, Reuters, AP,
   Washington Post, Bloomberg, any provider with "news"/"opinion" in
   its name, …) are **never** movie/natok/series providers. They belong
   only in Live TV (`LIVE_CHANNELS` in `js/app.js`), never in
   `data/feed.json`. Enforced by `NEWS_PROVIDER_RE` /
   `_is_news_provider()` at every entry point below.
2. **একটা এন্ট্রি দিয়ে প্রোভাইডার হয় না।**
   A channel becomes a feed-derived natok/series provider only with
   **≥3 entries of that kind**, a matching language majority
   (natok = বাংলা; series = বাংলা/হিন্দি/উর্দু/ডাবড), a provider label
   matching the real uploader, and rule 1. One short/clip never
   promotes a channel.
3. **নতুন/বদলানো এন্ট্রি গেট পাস না করলে লেখা হবে না।**
   `_validate_feed_candidate` refuses any new or changed entry whose
   provider is a news provider — hunt, search-hunt, complaints,
   replace-dead, every mode. The whole write aborts; junk cannot slip
   in through a side door.
4. **জাঙ্ক ফিডে থাকলে নিজে পরিষ্কার হবে।**
   `load_feed` filters news-provider entries out (like tombstones), so
   the next feed write purges them for good, and hunts treat their IDs
   as already-present so they are never re-added.
5. **সরানো জাঙ্ক ফিরবে না।**
   Deliberate deletions go in `data/blocked-ids.json` (tombstones).
   Merge, backup, restore and self-repair all honour tombstones.
   To restore a title, remove its tombstone first — human/Muse only.
6. **একটাও জাঙ্ক থাকলে বাগ-স্ক্যান ধরবে।**
   Hourly bug-scan counts news-provider entries of **any** kind;
   even 1 is reported as a bug (no ">6" tolerance) with the guide
   named in the proposal.
7. **সন্দেহ হলে যোগ নয়, রিপোর্ট।**
   If a provider/kind/language match is uncertain, skip and log the
   reason. Never guess a channel, year, genre, cast or episode.
   A missing title is honest; a junk title damages the site's name
   ("ভুলভাল হলে তো সাইটের বদনাম হবে" — owner, 2026-12-13).

## সাধারণ যাচাই (আগের নিয়ম, অপরিবর্তিত) / Standing verification

- Official uploader only; oEmbed 200; embeddable; BD-playable;
  720p minimum, 1080p preferred; full movie/natok/episode only
  (no clip/trailer/song/scene); movies 2010+ (2000–2009 already-live
  stay), natoks 2020+; 85% runtime guard (songs-only exception);
  dedupe by YouTube ID + title; `addedDate` on every new title;
  no Hindu-mythology cartoons; Islamic + Bengali-dub first;
  no piracy repos/links/uploads, ever.
- Series must be complete: single-episode series are counted hourly
  in bug-scan until their full episodes are added from official
  YouTube.
- The free AI never edits its own code or the player; it diagnoses
  and proposes in `data/ai-report.json` for Muse/Ovro review.

## টেস্ট / Proof required after any change here

- `_is_news_provider` true for Guardian/New Yorker/NYT Opinion/
  LA Times/BBC/CNN/"… News"; false for Deepto Natok, Bongo Dramas,
  Goldmines, Club 11.
- `_validate_feed_candidate` refuses a new Guardian natok.
- `load_feed` purges a planted news-provider entry.
- Live feed scan: 0 news-provider entries.
- `python3 -m py_compile scripts/free_ai_hunt.py` passes.
