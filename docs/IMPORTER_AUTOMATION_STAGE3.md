# Stage 3 — Importer & Automation Audit (2026-12-24)

Marker: STAGE3_IMPORTER_V456 · Guide: docs/FREE_AI_GUIDE.md Chapter DJ

## যা যাচাই হয়েছে (আগে থেকেই ছিল)
- **Separation:** AI lane = `scripts/free_ai_hunt.py` (official/free only, own gates);
  Manual/Owner lane = Admin owner-add + any-AI import box, entries marked
  `custom:true, ownerAdded:true, provider:'owner-added'`. Free AI never preloads
  the owner box. Owner content in feed at audit: 0 (lives in cloud/customTitles).
- **Duplicate prevention (existing):** hunt pre-check by YouTube ID + normalized
  title; write guard refuses newly introduced duplicate top-level IDs, entry/episode
  mass-drop, invalid IDs; manual box `mgDupCheck` warns on same link or
  name+year+language, different dub language allowed, owner may confirm.
- **Automation (existing):** workflow concurrency group (cancel-in-progress false);
  hourly one-full-hunt retry guard (:07/:27/:47 attempts); no-change = no commit
  (`scripts/free_ai_commit.sh`); 3-way merge + push retry backoff (no clobber);
  per-step continue-on-error BUT final step fails the run if any mode failed
  (partial failure never shown as success); backup + health-check steps;
  integrity/secret-scan gate before commit; atomic feed write, import failure
  leaves previous feed intact; checkpoint saves partial progress.

## যা ঠিক করা হয়েছে (v456)
1. Dead-link archive: ownerAdded top-level entries and ownerAdded series episodes
   are now report-only (`deadOwnerAdded` / `deadOwnerAddedEpisodes` in ai-report).
   Previously only the all-dead-series path had this guard — a dead ownerAdded
   movie/episode could have been archived/removed/replaced by free AI.
2. Write-time duplicate prevention: a candidate feed that introduces a new
   same name+year+language group is refused whole (review instead). Different dub
   language or different year still allowed; baseline review pairs grandfathered
   (may shrink, never grow).
3. `data/ai-report.json` now gets an explicit `reviewQueue` (suspect
   name+year+language pairs, never auto-deleted) and a capped `importLog`
   (last 30 dup-check runs) from every dup-check run.

## Tests (2026-12-24)
- py_compile OK. Synthetic guard tests: same name+year+language refused;
  different dub allowed; different year allowed; duplicate ID refused;
  grandfathered pair stays; pair shrink allowed — all PASS.
- Live-feed dup-check (5,970 entries): duplicate IDs 0, reviewQueue 1 pair
  (ft. Ziaul Faruq Apurba 2017 — truncated-name suspect, kept), importLog written.

## Gap — workflow file (owner step, GitHub App cannot push workflows)
`MISTRAL_API_KEY` and `CEREBRAS_API_KEY` are not passed in
`.github/workflows/free-ai-hunt.yml` step env, so Mistral/Cerebras never reach
Actions. Add to every hunt step's `env:` block:

```yaml
          MISTRAL_API_KEY: ${{ secrets.MISTRAL_API_KEY }}
          CEREBRAS_API_KEY: ${{ secrets.CEREBRAS_API_KEY }}
```

Until then failover runs those roles on OpenRouter/Gemini; runs do not fail.
