# Stage 4 — Security Audit (2026-12-25, v471)

- Backup taken before change; no content deleted.
- Secrets: no service_role / TMDb key / private token in public code (scan clean). TMDb key lives only in GitHub Actions secret TMDB_API_KEY, passed via workflow env. Supabase publishable key in frontend is by design (RLS-bound).
- Supabase RLS live test (anon): read movieghar_titles = 200 (public catalog, intended); INSERT = 401 permission denied; DELETE = 401 permission denied; rpc is_movieghar_admin as anon = 401. Unauthorized write is blocked.
- Admin: Supabase Auth sign-in + mgRequireAdmin() rpc is_movieghar_admin() before cloud save/delete; PIN PBKDF2 + lock + TOTP on device. STILL TO VERIFY in Supabase Dashboard with owner login: is_movieghar_admin() definition returns true only for owner email/uid.
- XSS: FOUND global esc() was identity (no escaping) while innerHTML templates used it for names/posters/searches. FIXED v471: esc() now encodes & < > " '. Local esc copies already stripped. No eval/document.write. CSP meta present (script-src limited, object-src none, form-action none).
- Input: admin import duplicate guard + review queue (Stage 3); owner any-site link opens with noopener (owner decision, kept).
