# QA Regression — QA_FIX_V325 (points 111–120, v325 reality)

`python3 scripts/qa_regression.py [--root .]` — read-only, exit 1 on
hard failure. Honest note (QA_FIX_V325): `scripts/free_ai_hunt.py`
does not import `run_qa()` yet, so the hourly bug-scan does not run
this check today. Wiring it in is a separate, tested step; until a
real run proves it, do not claim hourly QA coverage.

Covers: four-version consistency (sw/status/APP_VERSION/manifest),
shipped markers only (v310/v312/v313 + PERF_DEEP_V323 /
LIVE_TV_ONLY_V324 / PROBLEM_FIX_V325 — the never-merged v314 markers
must not be checked), network-first catalog (`data/feed.json` is
network-first by design since v293, cache = offline fallback only), feed integrity
(duplicate YouTube IDs = fail, duplicate name+year = warn/report-only,
director/writer/cast/rating/year/genre/industry/country counts,
single-episode series), Live TV presence, playback markers
(enablejsapi, subtitles, resume) + diagnostics log, backup/security
markers (snapshot, encrypted backup, 2FA gate, ai-control hold
switch), secret-leak patterns, relative canonical (hosts separate),
sitemap URL count.

Honest limit: this is code/data/security regression, not real-device
playback testing. Phone/browser playback, Live TV stream quality and
offline behaviour on the owner's phone still need a human check;
never claim device QA passed from this script alone.
