# social-servant-za

## Sales & Growth milestone
The `/sales` workspace is a public browser-local anonymous scenario planner, not an authenticated CRM. Five specialist roles reuse the existing eight allow-listed AI topics and cap; no new inference paths, customer fields, publishing or payment integrations. Proposal drafts use catalogue pricing and explicit indicative estimates. Stage probabilities are illustrative, not learned conversion rates. Manual local screening accepts an official OCDS JSON release package up to 4 MiB/150 releases when upstream fails; authenticity and eligibility require manual review. The scheduled source remains unchanged. Run `node tests/sales.test.mjs` and `node tests/revenue.test.mjs`. No schema or binding changes; revert this commit for rollback.


## Commercial launch readiness demo
`/client-portal` provides browser-local anonymous quote snapshots, simulated review, pro forma preview (not a tax invoice), gated delivery checks and handover. Import anonymous service/scenario fields from Sales & Growth. No real customers, credentials, payment links, invoice numbers, tax determinations or signatures. Production launch remains blocked by customer collection approval, identity/access-control implementation, CFO review and payment/sandbox approval. Revenue scan records allow-listed source failure diagnostics in the existing error row; no extra scans or AI quota. `node tests/portal.test.mjs` and `node tests/revenue.test.mjs`. No migration, bindings or paid services. Roll back by reverting this commit.


## Production preparation
`/enquiry` is fail-closed until intake, privacy review and staff verification are enabled, Turnstile and rate-limit secrets exist, business email is confirmed, and staff Access audience/issuer/allowed email list are set. Use `SIGNAL_DB` existing D1 tables; no additional database. Explicit host allowlist supports custom domain after it is added to Cloudflare. `/staff` and `/staff/api/enquiries` require a validated RS256 Access application JWT, exact issuer, audience and staff email; no unauthenticated data access. Staff data is not sent to inference. Scheduled deletion of expired enquiries/rate limits runs even if intake is disabled. Test before enabling real intake. `node tests/intake.test.mjs`. Payments remain disabled. Domain connection and verified production user journey still pending.


## Staff transaction rehearsal
Private `/staff` Access application is limited to approved chairman/CFO identities with signed token verification; staff allowlist stored in secret. `0005_payment_sandbox.sql` creates prefixed demonstration-only tables in existing SSZA D1 (free database count already at 10, no new database or production SS Pay deployment). Staff-only catalogue-priced synthetic invoice and exact simulated reconciliation, append-only ledger and audit. No bank details, real orders, card handling, external portfolio integration or actual transfers. Customer intake remains off pending live staff verification and privacy/mailbox review. `node tests/payment-sandbox.test.mjs`. Separate production payment infrastructure and verified corporate banking remain required.
