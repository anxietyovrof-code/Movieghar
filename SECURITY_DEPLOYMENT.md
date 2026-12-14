# Movieghar security deployment checklist

This branch intentionally does not change the live deployments. Merge/deploy only after the owner completes the Cloudflare configuration and tests.

## Complaint email proxy

The browser sends reports to `https://movieghar-32l.pages.dev/api/complaints`. The Pages Function is in `functions/api/complaints.js`. It:
- accepts POST/OPTIONS only from the two current site origins;
- validates JSON, category and message length;
- keeps the destination address and Resend API key server-side;
- returns an honest error if the mail service is not configured or delivery fails.

In the Cloudflare Pages project for `movieghar-32l`, set these as encrypted environment variables for **Production** (and Preview only if needed):
- `OWNER_EMAIL`: the owner's receiving email address;
- `RESEND_API_KEY`: a Resend API key with sending permission;
- `COMPLAINT_FROM_EMAIL`: a sender address on a domain verified in Resend.

Never put these values in frontend JavaScript, HTML, GitHub files, or screenshots. The sender domain must be verified in Resend before email delivery can work.

## Required Cloudflare dashboard controls

Before public deployment, configure a Cloudflare rate-limiting rule for:
- Hostname: `movieghar-32l.pages.dev`
- Path: `/api/complaints`
- Method: POST
- Suggested starting threshold: 5 requests per IP per 10 minutes, with a short block/challenge period.

Tune the rule after observing legitimate visitor traffic. Do not challenge ordinary browsing or add visitor login.

## Verification before production

1. Test a valid complaint from both allowed origins.
2. Test missing secrets (must return 503), invalid category/message (400), oversized body (413), and an unapproved Origin (403).
3. Confirm the owner receives exactly one email and the frontend reports failure honestly if delivery fails.
4. Check browser console/network for CSP or CORS errors.
5. Test both live deployments separately. GitHub Pages cannot host this Pages Function; its complaint form calls the Cloudflare Pages endpoint cross-origin.
6. Keep the existing main branch and both deployments unchanged until these tests pass.

## Important limitations

- The endpoint is not a complete anti-abuse system until the Cloudflare rate-limit rule is enabled.
- Do not put secrets in GitHub Actions logs or commit them to the repository.
- Admin PIN/2FA remains browser-local; it is not server-side access control.
- The repository's old commits may still contain previously exposed email details. Removing them from current frontend code does not erase Git history; rewriting history is a separate, potentially disruptive operation.
