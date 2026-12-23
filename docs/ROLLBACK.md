# মুভিঘর Rollback গাইড (73)

Static সাইট (GitHub Pages + Cloudflare Pages) — server deployment rollback নেই,
**git history-ই rollback**। দুই হোস্ট একই repo থেকে আসে, আলাদা থাকবে,
কোনোটা delete/merge/redirect করা যাবে না।

## সমস্যা হলে ধাপ
1. আগে backup: Admin প্যানেল → 💾 Backup download (settings, PIN/hash ছাড়া)।
   Feed-এর backup: `data/feed-backup.json` (free AI প্রতি রানে রাখে)।
2. কোন commit-এ সমস্যা শুরু: GitHub repo `anxietyovrof-code/Movieghar`
   → Commits → আগের ভালো commit-এর SHA নোট করুন।
3. ফিরিয়ে আনা (যেকোনো একটা):
   - GitHub ওয়েব: ওই commit → Browse files → খারাপ ফাইলগুলো আগের
     version দিয়ে replace করে commit (Allow লাগবে)।
   - অথবা Muse-কে বলুন: "vXXX-এ rollback করো" — আগের ফাইল layer করে
     নতুন commit পুশ হবে, history মুছবে না।
4. `sw.js` CACHE version এক বাড়ান (না হলে পুরনো cache দেখাবে)।
5. দুই হোস্ট আলাদা টেস্ট: home 200, version মিল, feed count ঠিক।
   ট্যাব বন্ধ করে আবার খুলুন।

## সুরক্ষা (67/68 static বিকল্প)
- Admin: PBKDF2 PIN hash + ৫ মিনিট idle / ২ মিনিট hidden হলে auto-lock,
  PIN ভুল চেষ্টায় বাড়তে থাকা delay।
- Rate-limit (per-device): অভিযোগ ১/মিনিট, দিনে সর্বোচ্চ ৫।
- আসল server auth/rate-limit চাইলে backend লাগবে (খরচ/হোস্টিং) —
  এখনকার free static ব্যবস্থায় এটাই সর্বোচ্চ, ভুয়া দাবি নয়।

## Backup / Restore (2026-12-23, Database Accuracy)
- প্রতিটি আপডেটের আগে backup: live `data/feed.json` + `data/status.json`
  + `sw.js` timestamp-সহ ফোল্ডারে রাখুন
  (Muse: `~/workspace/goals/public-movie-site/hidden_files/db-accuracy-*/backup-*/`;
  free AI: `data/feed-backup.json` প্রতি রানে)।
- Backup যাচাই: ফাইল সাইজ + entry count + MD5 live-এর সঙ্গে মিলিয়ে নিন।
- Restore (ভুল আপডেট হলে): backup `feed.json` আগের ভালো commit-এর
  ফাইল হিসেবে layer করে নতুন commit পুশ করুন (history মুছবেন না),
  `sw.js` CACHE এক বাড়ান, দুই হোস্টে count/version যাচাই করুন।
- Restore কখনো পরীক্ষা ছাড়া live-এ নয়: আগে copy-তে count/MD5 test।
- Duplicate নিয়ম (owner 2026-12-23): একই নাম+সাল+ভাষার জোড়া দুইটাই
  থাকবে; শুধু একই YouTube ID দুই entry-তে থাকলে সেটাই আসল duplicate।
