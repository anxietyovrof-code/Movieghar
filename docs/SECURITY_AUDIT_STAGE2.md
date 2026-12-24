# Stage 2 — Security Audit (2026-12-24)

Scope: static site (GitHub Pages + Cloudflare Pages) + Supabase admin/cloud catalog.
No content deleted, player untouched, no visitor login wall added.

## Verified good
- Admin: Supabase Auth email/password; every cloud write gated by
  `mgRequireAdmin()` -> RPC `is_movieghar_admin()`; non-admin session signed out.
  Publishable key in frontend is by design; no service_role key in repo.
- RLS: `movieghar_titles` public SELECT, INSERT/UPDATE/DELETE only when
  `is_movieghar_admin()`; `user_library` per-user policies (auth.uid() = user_id).
- Local PIN: PBKDF2 hash only, lockout/delay, 5-min idle / 2-min hidden auto-lock.
  Local TOTP 2FA on-device (secret in localStorage — device security matters).
- Secret scan: no secret-shaped strings in js/app.js or index.html;
  AIza/ghp_ hits are regex patterns in scripts/qa_regression.py and the
  workflow secret-scan gate. Workflow: permissions {} default, job only
  contents:write + actions:read, actions SHA-pinned, persist-credentials
  false, integrity+secret gate before commit, allowlisted commit paths.
- XSS: no eval/document.write; data rendered via textContent/createElement;
  remaining innerHTML uses static markup or escaped values (esc strips <>&").
- CSP meta in index/player (script-src no unsafe-inline), Cloudflare
  `_headers`: nosniff, Referrer-Policy, X-Frame-Options DENY,
  frame-ancestors 'none', Permissions-Policy.
- Owner content: ownerAdded/custom marking; free AI guide forbids deleting
  or hiding owner/manual content.

## Gaps (need dashboard/backend, not fixable from repo alone)
1. `is_movieghar_admin()` definition is NOT in this repo — verify in
   Supabase Dashboard that it checks a fixed admin identity (not merely
   "any authenticated user") and is SECURITY DEFINER with safe search_path.
2. GitHub Pages cannot send security headers; `_headers` applies only to
   Cloudflare Pages. Meta CSP covers both.
3. CSP connect-src/frame-src allow https: broadly (needed for streams/tubes);
   style-src allows unsafe-inline. Tightening needs per-feature testing.
4. supabase-js loaded from jsDelivr `@2` unpinned, no SRI. Pin exact
   version + SRI after testing admin login.
5. No server-side rate limiting / failed-login log / admin activity log
   (Supabase Auth logs in dashboard only). Complaint rate limit is per-device.
6. Session persists in browser (persistSession) — shared-device risk;
   auto-lock mitigates. True server 2FA/permissions need backend plan.
