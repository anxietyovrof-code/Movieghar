# Stage 5 — AI & Manual Importer Upgrade (2026-12-25, v472)

Marker: STAGE5_IMPORTER_V472

## যা ছিল
- আলাদা lane: Muse/free-AI legal-only hunt (`scripts/free_ai_hunt.py`);
  owner manual + ChatGPT/any-AI import (`ownerAdded`, কেউ delete/hide না)।
- `mgDupCheck` manual + AI lane-এ; free-AI write-time duplicate guard,
  reviewQueue + importLog `data/ai-report.json`-এ (Stage 3)।

## যা ঠিক হলো (v472)
1. একই `mgDupCheck` এখন JSON import-এও — দ্বিতীয়বার একই কনটেন্ট ঢুকবে না
   (ভিন্ন dub ভাষা আগের মতোই দুটোই চলবে)।
2. Import history + error log Admin-এ (`mgImportLog`, শেষ ৫০টা):
   lane (manual/ai/json), যোগ, duplicate বাদ, ভুলের কারণ।
3. Review queue (`mgReviewQueue`, শেষ ১০০টা): নাম/বছর/চালানোর লিংক
   না থাকলে AI preview-তে ⚠ review দেখায়, টিক auto ওঠে না —
   auto import বন্ধ, Ovro দেখে টিক দিলেই যোগ হবে।
4. Owner settlement অপরিবর্তিত: owner-এর আনা কিছু delete/hide হয় না;
   review queue শুধু সতর্ক করে, সিদ্ধান্ত Ovro-র।
