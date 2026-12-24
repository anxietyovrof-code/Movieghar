# মুভিঘর Stage 4 — Content & Source Quality Audit (2026-12-24)

তারিখ: 2026-12-24 (Asia/Dhaka) · ভিত্তি: Stage 3 commit `0538a9b4`-এর পরের live feed
(মাঝে movie hunt + Dil-e-Momin series sync এসেছে; audit চলাকালে feed 5,975 → 5,976 হয়েছে,
সব fill নতুন live-এর উপর rebase করা — কোনো clobber নয়)।

## Live অবস্থা (audit শুরুর fresh fetch, দুই host-এই identical md5)

- মোট 5,976 titles: 2,886 movie / 575 series / 2,515 natok; episodes 27,571
- Duplicate YouTube ID (main): 0 · episode ID duplicate: 0 (27,571 unique)
- Title+year+language duplicate group: 0 (duplicate rule অনুযায়ী review-যোগ্য কিছু পাওয়া যায়নি)
- Live TV: 102 channels (`js/app.js` LIVE_CHANNELS-এ গোনা; status.json-ও 102)
- status.json সংখ্যা stale ছিল (5,970) — এই push-এ feed অনুযায়ী 5,976 করা হয়েছে

## 1. Dead link detection (oEmbed)

Light oEmbed check, unique 4,819 ID:

| Group | Checked | 200 OK | Dead |
|---|---|---|---|
| সব movie (youtubeId আছে এমন) | 2,808 | 2,808 | 0 |
| Series main ID | 574 | 574 | 0 |
| Natok random sample | 600 | 600 | 0 |
| Episode random sample (27,522 থেকে, audit শুরুর feed) | 789 unique | 789 | 0 |
| Live TV fixed live ID | 48 | 48 | 0 |

- 1টি timeout (Full And Final) আলাদা recheck-এ 200 — dead নয়।
- অর্থাৎ এই audit-এ নতুন dead link পাওয়া যায়নি; replacement-এর দরকার হয়নি।
- আগের `data/ai-report.json` deadLinks-এ 180টি পুরনো dead entry আছে (152 episode /
  27 feed / 1 cloud-owner) — যাচাই করে দেখা গেছে এগুলোর কোনোটাই এখন feed/episode-এ নেই
  (আগেই সরানো/লুকানো); cloud-owner 1টি report-only, ছোঁয়া হয়নি।
- সীমা: oEmbed 200 মানে ভিডিও exists/public; BD geo-playability বা embed-block
  এতে ধরা পড়ে না। Natok-এর বাকি 1,915 ও episode-এর বাকি ~26,733 এই রানে check হয়নি —
  hourly free-AI sweep-এর কাজ হিসেবে রয়ে গেল।

## 2. Metadata correction (শুধু deterministic fill, guess নয়)

আগে missing: genre 122 · industry 70 · country 26 · year 68 · addedDate 384

এই push-এ 59টি fill (existing field থেকে নিশ্চিত taxonomy mapping):

- industry=তুর্কি ×9 (country=তুরস্ক, Deepto TV বাংলা ডাবড)
- industry=বলিউড ×33 (হিন্দি + ভারত, MX Player natok/short)
- industry=টালিগঞ্জ ×4 (বাংলা + ভারত)
- industry=হলিউড ×5 (ইংরেজি + যুক্তরাষ্ট্র/আমেরিকা)
- industry=ইউরোপীয় ×1 (Rendel, country=ফিনল্যান্ড)
- country=জাপান ×6 (industry=জাপানি)
- country=ভারত ×1 (Babumoshai Bandookbaaz, industry=বলিউড)

পরে missing: genre 122 · industry 18 · country 19 · year 68 · addedDate 384

বাকি কেন রয়ে গেল (guess করা হয়নি):

- industry 18: যুক্তরাজ্যের English short ×5 (হলিউড/ইউরোপীয় দুটোই site-এ আছে —
  ambiguous), রাশিয়া ×1 (Gogol), country-ই নেই এমন Internet Archive adult/foreign ×12
- country 19: Hollywood-labelled English ×8 (আসলে Ireland/UK/US মিশ্র — guess নয়),
  IA adult/foreign ×10, live Kids Message ×1
- genre 122 ও year 68: verified source (official/IMDb name+year match) ছাড়া ভরা হয়নি;
  description-এও year hint নেই যাচাই করা হয়েছে। এগুলো পরের verified batch-এর কাজ।
- addedDate 384: আসল যোগের তারিখ জানা নেই, বানানো তারিখ বসানো হয়নি।

## 3. Episode integrity — ≤1 episode series 50টি

| শ্রেণি | সংখ্যা | মানে |
|---|---|---|
| 0 episode | 2 | Girls Squad, Mafia — main ID oEmbed 200, কিন্তু episode list খালি; review দরকার |
| Full-bundle (এক ভিডিওতে পুরো series) | 8 | MX Player ×5 + anime full-dub ×3 — ঠিক আছে |
| Paid OTT/anime first-episode only | 26 | Chorki/Hoichoi/Binge/Bioscope+/Netflix/Prime/Crunchyroll/Anime Times — বাকি পর্ব paid, free official নেই; fake episode বসানো হয়নি |
| Free TV running/incomplete | 14 | HUM/ARY/My TV/Maasranga ইত্যাদি — পর্ব যোগ করা বাকি |

- totalEpisodes > 1 কিন্তু মাত্র 1 পর্ব: Laadli (26), Betiyaan (8), Khayesh (6) — সত্যিই incomplete।
- Reminder queue: `data/ai-report.json` bugScan episodeWatch-এ 30টি series queue-তে আছে
  (gappedSeries 69) — hourly free AI-এর episode-যোগের কাজ চলমান; এই audit-এ
  কোনো episode বানানো/যোগ করা হয়নি।

## 4. Live TV

- 102 channels নিশ্চিত (app.js LIVE_CHANNELS গোনা = 102, status.json = 102)।
- Fixed live ID আছে 48টির — সব oEmbed 200; বাকিগুলো channel-embed ধরনের।
- সর্বশেষ sweep note অনুযায়ী NBC News NOW live ID ঠিক আছে; এই audit-এ
  কোনো channel বদলানো/সরানো হয়নি।

## 5. Poster

- Explicit poster field 178টি: maxres 1, sddefault 101, IA/Wikimedia 76।
- sddefault 101টির maxres HEAD-check: সব 404 — অর্থাৎ বড় poster সত্যিই নেই,
  sddefault-ই best available; কোনো upgrade সম্ভব হয়নি, ভুল poster-ও পাওয়া যায়নি।
- বাকি titles-এর poster youtubeId থেকে maxres-first নিয়মে আসে (site logic)।

## নিয়ম মানা হয়েছে

- কিছু delete/hide করা হয়নি; ownerAdded ছোঁয়া হয়নি; player freeze অপরিবর্তিত।
- শুধু official/free source; metadata শুধু deterministic; year/genre guess নয়।
- Push-এর আগে backup রাখা, compact JSON feed, fresh live-এর উপর rebase।

## Remaining (সম্পূর্ণ বলে দাবি করা হচ্ছে না)

1. genre 122 + year 68 verified batch বাকি।
2. industry 18 + country 19 ambiguous — verified source লাগবে।
3. ≤1-episode 50টির মধ্যে free-TV 14টির পর্ব যোগ + 0-episode 2টির review বাকি;
   paid-OTT 26টি free official পর্ব না এলে এমনই থাকবে।
4. Natok/episode পুরো oEmbed sweep এই রানে হয়নি (sample হয়েছে)।
5. addedDate 384 অজানা রয়ে গেল।

## Push note

প্রথম Stage 4 push (`75635be8`) live হওয়ার ৪০ সেকেন্ড পর একটি movie-hunt push
(`d15756b4`, RH 100 যোগ) পুরনো feed-ভিত্তিক হওয়ায় 59টি fill clobber করে ফেলেছিল।
Fill আবার নতুন live (5,977 titles)-এর উপর rebase করে re-apply করা হয়েছে —
কোনো title হারায়নি। ভবিষ্যতে hunt/sync push-এর আগে fresh feed rebase বাধ্যতামূলক।
