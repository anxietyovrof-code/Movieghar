# বার-বার রিচেক তালিকা — সস ১–৩০ + ভিডিও ৭৩ পয়েন্ট

মালিকের নিয়ম (2026-12-13 23:00): এই পয়েন্টগুলো বার বার চেক দিতে হবে।
- ফ্রি এআই: প্রতি ঘণ্টার bug-scan (`scripts/free_ai_hunt.py` FRESH_CODE_MARKERS + freshness audit)
- Muse: দৈনিক cron `recheck-103-daily` — দুই হোস্ট আলাদা টেস্ট, ফাঁক পেলে ঠিক + পুশ
- দুই সাইট আলাদা থাকবে: https://anxietyovrof-code.github.io/Movieghar/ ও https://movieghar-32l.pages.dev/ — delete/merge/redirect কখনো নয়। পরিবর্তনের আগে backup।

## সসের ১–৩০
1. দুই সাইটের Google SEO ও Indexing ঠিক
2. দুই সাইটের Canonical URL সঠিক (self-canonical)
3. sitemap.xml ঠিক (দুই হোস্টই)
4. robots.txt ঠিক
5. Homepage বাংলা language সেটিং (`lang="bn"`)
6. Player page SEO title ও description
7. Player page canonical ও Open Graph
8. 404 error page
9. Search Console-এ দুই সাইট verify
10. Google-এ "মুভিঘর" সার্চে পাওয়ার SEO
11. App version ও cache version একই (sw/status/app/manifest)
12. পুরনো cache-এ আপডেট না দেখানোর সমস্যা নেই
13. Privacy Policy ও Privacy Notice আপডেট
14. Admin panel security শক্তিশালী
15. Admin PIN protection পরীক্ষা
16. Player-এ পুরনো "সিনেমা ঝুলি" নাম নেই, Movieghar
17. YouTube ও Internet Archive playback পরীক্ষা
18. Subtitle ও fullscreen ঠিকমতো কাজ করে
19. Broken video link ও invalid YouTube ID পরীক্ষা
20. Duplicate movie/series/natok শনাক্ত (০)
21. ভুল title/poster/category ঠিক (poster সবচেয়ে sharp HD)
22. Website loading speed
23. Mobile responsive design
24. কম RAM ও slow internet-এ performance
25. JavaScript error ও broken link ঠিক
26. PWA ও offline cache পরীক্ষা
27. GitHub Pages ও Cloudflare Pages আলাদা পরীক্ষা
28. দুই সাইটের file/version/functionality তুলনা
29. প্রতিটি পরিবর্তনের আগে backup
30. শেষে দুই সাইট আলাদা final testing

## ভিডিওর ৭৩ পয়েন্ট (সারসংক্ষেপ ধরে চেক)
1–8. SEO: homepage meta, প্রতি টাইটেলের deep-link `?watch=`, dynamic meta/OG, Movie/TVSeries schema, breadcrumb, OG/Twitter, Search Console, hreflang
9–18. Discovery: search, genre/country/year/audio filter, rating sort, Recently Added, Trending, Hidden Gems, 🎲 Random
19–28. Continue Watching, History, Watchlist, Recently Viewed, ✨ For You, Details, Similar, AMOLED কালো, smooth, skeleton loading
29–38. Player: subtitle size/color/sync, audio track/boost, speed, auto-next, resume, 🔀 source switching, error recovery, fullscreen
39–48. Performance: lazy load, infinite scroll, cache, slow-net/low-RAM, PWA install, offline watchlist
49–58. Admin/data: admin panel, bulk import/export/delete-hide, duplicate/broken/health check, feedback inbox, activity log, backup, update history
59–66. Design/branding: premium design, typography/fonts, মুভিঘর branding সব জায়গায় (manifest/playerসহ), 404 দুই হোস্টে
67–73. Security: PIN auto-lock (server auth-এর static বিকল্প), per-device rate-limit, input validation, secure external links (noopener), privacy, backup verify, rollback গাইড (`docs/ROLLBACK.md`)

সৎ সীমা: আসল server-side auth/rate-limit-এর জন্য backend লাগবে (খরচ); Google indexing Google-এর হাতে — প্রতিদিন চেক চলছে, ভুয়া দাবি নয়। 18+ কখনো discovery/search/hero-তে আসবে না। Player freeze: চেহারা/নিয়ম বদল নয়, শুধু মালিকের বলা bug-fix।
