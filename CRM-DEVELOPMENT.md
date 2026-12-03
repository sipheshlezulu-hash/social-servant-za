# CRM V1 — development record

Branch: `phase3-crm`, based on Phase 2. No production deployment. `src/crm.js` is an internal repository module, deliberately not mounted on any HTTP route. It supports active-lead summaries, status filtering, bounded pagination (25 default, 100 max), and atomic new→reviewing→closed or new→closed transitions. No contact fields in list projection. No reopen in V1. Authentication, authorisation, audit trail, contact-detail access, CSRF controls and operational privacy approval required before connecting to a dashboard.

`prototypes/crm.html` is a standalone synthetic-data interface outside the public assets directory. Download and open locally to demonstrate status filters and transitions. No network or persistent storage. UI browser testing pending.

## Real staging D1 SQL verification
3 Dec 2026: inserted two uniquely identified synthetic leads (active and expired). Active-only list returned one row with id, created_at, service, budget and status. New→reviewing succeeded; stale update rejected; expired update rejected; reviewing→closed succeeded. Summary returned closed=1 for the synthetic controls. Both CRM-specific rows removed, zero remaining. This validates SQL behavior, not an authenticated deployed CRM route.

## Phase 2 dependency
At 19:24 UTC the hourly Cron QA controls were still present, before the next scheduled hour. Do not declare Cron execution verified. Live Turnstile success/replay, browser integration, privacy approval, main branch reconciliation and production release remain open. No real customer data used or collected. No VAH Afrika changes.

## Admin access foundation
Added `src/admin-auth.js` with dependency-injected JWT verification against a pinned Cloudflare Access issuer and app audience, RS256, expiry/issued-at requirements, application-token type and explicit administrator email allowlist. `src/admin-api.js` is a fail-closed read-only API for summary and restricted lead list; no write routes, no public mounting, no contact data in list projection. Five local Node tests passed using mock JWT verification and D1. Real JOSE library dependency/wiring, signed-token integration, Cloudflare Access app policy, approved admin identities, audit trail, CSRF controls and live deployment remain outstanding. No identity provider, account-wide settings or production resources modified.
