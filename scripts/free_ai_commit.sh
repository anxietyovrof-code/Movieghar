#!/usr/bin/env bash
# Conflict-proof commit for the free-AI hunt.
# Old flow used `git stash pop` after rebase: when another writer pushed
# feed.json/app.js during the hunt (runs #38, #44), stash pop conflicted
# and the whole run failed at the commit step, losing the hunt's adds.
# New flow: save hunt files aside, reset to latest origin/main, union-merge
# feed.json by youtubeId (fill blanks from hunt), three-way merge app.js/sw.js,
# copy generated reports, then commit+push with merge-retry.
set -euo pipefail
# FEED_SPLIT_ALLOWLIST_FIX_20261227: FEED_SPLIT_V479 made every feed
# write also refresh data/feed-{movies,series,natoks,other,index}.json,
# but this allowlist (and the workflow gate) never learned those names,
# so runs #517-#531 all died here in ~1s with "unexpected files" and
# published nothing. Split files are first-class commit files now;
# merge_onto_latest regenerates them from the merged feed below.
FILES="data/feed.json data/feed-movies.json data/feed-series.json data/feed-natoks.json data/feed-other.json data/feed-index.json js/app.js sw.js data/ai-report.json data/feed-backup.json data/feed-backup.meta.json data/status.json sitemap.xml"
git config user.name "github-actions[bot]"
git config user.email "github-actions[bot]@users.noreply.github.com"
unexpected="$(git status --porcelain --untracked-files=all | cut -c4- | grep -Ev '^(data/feed\.json|data/feed-movies\.json|data/feed-series\.json|data/feed-natoks\.json|data/feed-other\.json|data/feed-index\.json|js/app\.js|sw\.js|data/ai-report\.json|data/feed-backup\.json|data/feed-backup\.meta\.json|data/status\.json|sitemap\.xml)$' || true)"
if [ -n "$unexpected" ]; then echo "ERROR: unexpected files changed:"; echo "$unexpected"; exit 1; fi
if [ -z "$(git status --porcelain -- $FILES)" ]; then echo "No feed changes to commit."; exit 0; fi
auth="$(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)"
gitc() { git -c "http.https://github.com/.extraheader=AUTHORIZATION: basic $auth" "$@"; }
# FREE_AI_NO_FAIL_V442: network git ops can never hang the step;
# fetch/push get hard timeouts, retries back off (5s,10s,20s,40s).
gitc_net() { timeout 120 git -c "http.https://github.com/.extraheader=AUTHORIZATION: basic $auth" "$@"; }
SAVE="$(mktemp -d)"; BASE_SHA="$(git rev-parse HEAD)"
for f in $FILES; do if [ -f "$f" ]; then mkdir -p "$SAVE/$(dirname "$f")"; cp "$f" "$SAVE/$f"; fi; done
merge_onto_latest() {
  gitc_net fetch origin main
  # Bug fix 2026-12-13: old union-merge dropped (a) new episodes appended
  # to an existing series (fill-blanks only), (b) hunt deletions of dead
  # titles, (c) entries without youtubeId, and overwrote newer
  # status.json with the hunt's stale copy. Now: 3-way per-entry merge
  # against the hunt's base feed; episodes union by id; deletions
  # propagate when main did not touch the entry; status copied only
  # when newer than main's.
  git show "$BASE_SHA:data/feed.json" > "$SAVE/base-feed.json" 2>/dev/null || echo '[]' > "$SAVE/base-feed.json"
  git reset --hard origin/main
  python3 - "$SAVE/data/feed.json" "$SAVE/base-feed.json" <<'PYEOF'
import json,sys
def load(path):
    try:
        d=json.load(open(path,encoding="utf-8"))
        return d if isinstance(d,list) else []
    except Exception:
        return []
hunt,base,cur=load(sys.argv[1]),load(sys.argv[2]),load("data/feed.json")
# Tombstones (data/blocked-ids.json, latest main after reset): a
# deliberate deletion must survive this merge even when the hunt's
# base snapshot predates it. Filter every side before merging.
try:
    _bd=json.load(open("data/blocked-ids.json",encoding="utf-8"))
    _entries=_bd.get("entries") if isinstance(_bd,dict) else _bd
    blocked={e["youtubeId"] for e in (_entries or [])
             if isinstance(e,dict) and e.get("youtubeId")}
except Exception:
    blocked=set()
def strip_blocked(feed):
    out=[]
    for e in feed:
        if isinstance(e,dict) and e.get("youtubeId") in blocked:
            continue
        if isinstance(e,dict) and isinstance(e.get("episodes"),list):
            e=dict(e,episodes=[ep for ep in e["episodes"]
                   if not (isinstance(ep,dict)
                           and ep.get("youtubeId") in blocked)])
        out.append(e)
    return out
if blocked:
    _before=(len(hunt),len(base),len(cur))
    hunt,base,cur=(strip_blocked(hunt),strip_blocked(base),
                   strip_blocked(cur))
    print(f"tombstones: {len(blocked)} blocked ids; stripped "
          f"hunt {_before[0]-len(hunt)}, base {_before[1]-len(base)}, "
          f"cur {_before[2]-len(cur)}")
def key(e):
    return e.get("youtubeId") or ("url:"+e["videoUrl"] if e.get("videoUrl") else None)
base_by={key(e):e for e in base if isinstance(e,dict) and key(e)}
hunt_by={key(e):e for e in hunt if isinstance(e,dict) and key(e)}
out=[]; added=deleted=updated=0
for e in cur:
    k=key(e) if isinstance(e,dict) else None
    if k and k in base_by and k not in hunt_by:
        if e==base_by[k]:
            deleted+=1; continue
        out.append(e); continue
    if k and k in hunt_by and hunt_by[k]!=base_by.get(k):
        h=hunt_by[k]
        if e==base_by.get(k):
            out.append(h); updated+=1; continue
        merged=dict(e)
        for kk,v in h.items():
            if kk=="episodes" and isinstance(v,list):
                eps=list(merged.get("episodes") or [])
                seen={x.get("youtubeId") or x.get("url") or x.get("name") for x in eps if isinstance(x,dict)}
                for x in v:
                    xk=(x.get("youtubeId") or x.get("url") or x.get("name")) if isinstance(x,dict) else None
                    if xk not in seen:
                        eps.append(x); seen.add(xk)
                merged["episodes"]=eps
            elif merged.get(kk) in (None,"",[],{}) and v not in (None,"",[],{}):
                merged[kk]=v
        out.append(merged); updated+=1; continue
    out.append(e)
cur_keys={key(e) for e in cur if isinstance(e,dict) and key(e)}
for e in hunt:
    k=key(e) if isinstance(e,dict) else None
    if k and k not in cur_keys and k not in base_by:
        out.append(e); added+=1
    elif not k and e not in cur and e not in base:
        out.append(e); added+=1
json.dump(out,open("data/feed.json","w",encoding="utf-8"),ensure_ascii=False)
print(f"3way-merge: +{added} -{deleted} ~{updated} total {len(out)}")
PYEOF
  for f in data/ai-report.json data/feed-backup.json data/feed-backup.meta.json sitemap.xml; do
    if [ -f "$SAVE/$f" ]; then cp "$SAVE/$f" "$f"; fi
  done
  if [ -f "$SAVE/data/status.json" ]; then
    python3 - "$SAVE/data/status.json" <<'PYEOF'
import json,sys,shutil
try:
    new=json.load(open(sys.argv[1],encoding="utf-8"))
    cur=json.load(open("data/status.json",encoding="utf-8"))
    if str(new.get("checkedAt",""))>=str(cur.get("checkedAt","")):
        shutil.copy(sys.argv[1],"data/status.json")
    else:
        print("status.json: main copy newer, keeping it")
except Exception:
    shutil.copy(sys.argv[1],"data/status.json")
PYEOF
  fi
  for f in js/app.js sw.js; do
    if [ -f "$SAVE/$f" ] && ! cmp -s "$SAVE/$f" "$f"; then
      git show "$BASE_SHA:$f" > "$SAVE/base.tmp" 2>/dev/null || cp "$f" "$SAVE/base.tmp"
      cp "$SAVE/$f" "$SAVE/hunt.tmp"
      if git merge-file "$SAVE/hunt.tmp" "$SAVE/base.tmp" "$f"; then cp "$SAVE/hunt.tmp" "$f"; else echo "WARN: $f merge conflict, keeping latest main version"; fi
    fi
  done
  python3 -m json.tool data/feed.json > /dev/null
  # FEED_SPLIT_ALLOWLIST_FIX_20261227: regenerate the split catalog
  # from the MERGED feed (never copy the hunt's splits: after a union
  # merge they can disagree with feed.json, and the app would serve a
  # stale catalog). Same shapes as FEED_SPLIT_V479 in free_ai_hunt.py.
  python3 - <<'PYEOF'
import datetime, json, os
feed = json.load(open("data/feed.json", encoding="utf-8"))
parts = {}
for kind, name in (("movie", "movies"), ("series", "series"),
                   ("natok", "natoks")):
    sub = [e for e in feed if isinstance(e, dict) and e.get("kind") == kind]
    parts[name] = len(sub)
    with open(os.path.join("data", "feed-" + name + ".json"), "w",
              encoding="utf-8") as fh:
        fh.write(json.dumps(sub, ensure_ascii=False,
                            separators=(",", ":")) + "\n")
other = [e for e in feed if isinstance(e, dict)
         and e.get("kind") not in ("movie", "series", "natok")]
if other:
    parts["other"] = len(other)
    with open(os.path.join("data", "feed-other.json"), "w",
              encoding="utf-8") as fh:
        fh.write(json.dumps(other, ensure_ascii=False,
                            separators=(",", ":")) + "\n")
elif os.path.exists(os.path.join("data", "feed-other.json")):
    os.remove(os.path.join("data", "feed-other.json"))
ver = ""
try:
    ver = json.load(open("data/status.json",
                         encoding="utf-8")).get("version", "")
except Exception:
    pass
if not ver:
    try:
        ver = json.load(open("data/feed-index.json",
                             encoding="utf-8")).get("version", "")
    except Exception:
        pass
with open(os.path.join("data", "feed-index.json"), "w",
          encoding="utf-8") as fh:
    fh.write(json.dumps(
        {"version": ver, "total": len(feed), "parts": parts,
         "generatedAt": datetime.datetime.now(
             datetime.timezone(datetime.timedelta(hours=6))).isoformat(),
         "note": "FEED_SPLIT split catalog; "
                 "feed.json fallback on mismatch"},
        ensure_ascii=False, indent=1) + "\n")
print(f"split regenerated from merged feed: total {len(feed)} {parts}")
PYEOF
}
for i in 1 2 3 4 5; do
  merge_onto_latest
  for f in $FILES; do if [ -e "$f" ]; then git add -- "$f"; fi; done
  if git diff --cached --quiet; then echo "Nothing left to commit after merge."; exit 0; fi
  # Same secret-shape scan as the workflow gate, applied to ALL staged
  # files (split catalog included) before any checkpoint publish.
  pattern='(AIza[0-9A-Za-z_-]{20,}|gsk_[0-9A-Za-z_-]{20,}|sk-or-v1-[0-9A-Za-z_-]{20,}|gh[pousr]_[0-9A-Za-z]{20,}|github_pat_[0-9A-Za-z_]{20,}|xox[baprs]-[0-9A-Za-z-]{10,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)'
  # NOTE: no grep -q here — with pipefail, grep -q exiting on first
  # match SIGPIPEs the upstream greps on the huge one-line feed diff
  # and the scan silently passes (verified in local simulation).
  if git diff --cached -U0 | grep -E '^\+' | grep -Ev '^\+\+\+' | grep -E "$pattern" > /dev/null; then
    echo "ERROR: possible secret in staged changes; refusing to commit"; exit 1
  fi
  git commit -m "Free AI hunt: add verified movies, natoks and series episodes"
  if gitc_net push origin HEAD:main; then echo "Pushed on attempt $i"; exit 0; fi
  echo "Push rejected (concurrent writer), re-merging, attempt $i of 5"; sleep $((5 * i))
done
echo "ERROR: push failed after retries."; exit 1
