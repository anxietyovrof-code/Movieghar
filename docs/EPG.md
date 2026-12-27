# EPG (v482)

Official-source programme guide for **Al Jazeera English** and **ABC News Australia** only — the only 2 of 102 channels with a verified official free schedule (checked 2026-12-27; BD/other channels: no official machine-readable guide, aggregators rejected, nothing invented).

- Data: `data/epg.json` (server-scraped; neither source sends CORS)
- Refresh: `python3 scripts/epg_refresh.py` daily in a GitHub workflow step + `git add data/epg.json` (workflow file edit needs owner paste — GitHub App cannot push workflows)
- App auto-hides EPG when data >36h old or no current programme
