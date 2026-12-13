#!/usr/bin/env bash
# Conflict-proof commit for the free-AI hunt.
# Old flow used `git stash pop` after rebase: when another writer pushed
# feed.json/app.js during the hunt (runs #38, #44), stash pop conflicted
# and the whole run failed at the commit step, losing the hunt's adds.
# New flow: save hunt files aside, reset to latest origin/main, union-merge
# feed.json by youtubeId (fill blanks from hunt), three-way merge app.js/sw.js,
# copy generated reports, then commit+push with merge-retry.
set -euo pipefail
FILES="data/feed.json js/app.js sw.js data/ai-report.json data/feed-backup.json data/feed-backup.meta.json data/status.json sitemap.xml"
git config user.name "github-actions[bot]"
git config user.email "github-actions[bot]@users.noreply.github.com"
unexpected="$(git status --porcelain --untracked-files=all | cut -c4- | grep -Ev '^(data/feed\.json|js/app\.js|sw\.js|data/ai-report\.json|data/feed-backup\.json|data/feed-backup\.meta\.json|data/status\.json|sitemap\.xml)$' || true)"
if [ -n "$unexpected" ]; then echo "ERROR: unexpected files changed:"; echo "$unexpected"; exit 1; fi
if [ -z "$(git status --porcelain -- $FILES)" ]; then echo "No feed changes to commit."; exit 0; fi
auth="$(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)"
gitc() { git -c "http.https://github.com/.extraheader=AUTHORIZATION: basic $auth" "$@"; }
SAVE="$(mktemp -d)"; BASE_SHA="$(git rev-parse HEAD)"
for f in $FILES; do if [ -f "$f" ]; then mkdir -p "$SAVE/$(dirname "$f")"; cp "$f" "$SAVE/$f"; fi; done
merge_onto_latest() {
  gitc fetch origin main
  git reset --hard origin/main
  python3 - "$SAVE/data/feed.json" <<'PY'
import json,sys
try: hunt=json.load(open(sys.argv[1],encoding="utf-8"))
except Exception: hunt=None
if isinstance(hunt,list):
    cur=json.load(open("data/feed.json",encoding="utf-8"))
    by={e.get("youtubeId"):e for e in cur if isinstance(e,dict) and e.get("youtubeId")}
    added=0
    for e in hunt:
        if not isinstance(e,dict): continue
        yid=e.get("youtubeId")
        if yid and yid in by:
            for k,v in e.items():
                if by[yid].get(k) in (None,"",[],{}) and v not in (None,"",[],{}): by[yid][k]=v
        elif yid:
            cur.append(e); by[yid]=e; added+=1
    json.dump(cur,open("data/feed.json","w",encoding="utf-8"),ensure_ascii=False)
    print(f"union-merge: +{added} hunt entries, total {len(cur)}")
PY
  for f in data/ai-report.json data/feed-backup.json data/feed-backup.meta.json data/status.json sitemap.xml; do
    if [ -f "$SAVE/$f" ]; then cp "$SAVE/$f" "$f"; fi
  done
  for f in js/app.js sw.js; do
    if [ -f "$SAVE/$f" ] && ! cmp -s "$SAVE/$f" "$f"; then
      git show "$BASE_SHA:$f" > "$SAVE/base.tmp" 2>/dev/null || cp "$f" "$SAVE/base.tmp"
      cp "$SAVE/$f" "$SAVE/hunt.tmp"
      if git merge-file "$SAVE/hunt.tmp" "$SAVE/base.tmp" "$f"; then cp "$SAVE/hunt.tmp" "$f"; else echo "WARN: $f merge conflict, keeping latest main version"; fi
    fi
  done
  python3 -m json.tool data/feed.json > /dev/null
}
for i in 1 2 3 4 5; do
  merge_onto_latest
  git add -- $FILES
  if git diff --cached --quiet; then echo "Nothing left to commit after merge."; exit 0; fi
  git commit -m "Free AI hunt: add verified movies, natoks and series episodes"
  if gitc push origin HEAD:main; then echo "Pushed on attempt $i"; exit 0; fi
  echo "Push rejected (concurrent writer), re-merging, attempt $i of 5"; sleep 5
done
echo "ERROR: push failed after retries."; exit 1
