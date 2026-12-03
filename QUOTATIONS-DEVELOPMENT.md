# Quotation engine V1 — development record

Internal draft estimator only; no HTTP routes, customer data, persistence, delivery or payment functionality. Catalogue checked against `public/index.html` on phase3-crm: three packages and eleven individual services, ZAR cents. Package subscriptions default to off; monthly-only services are separate. From-prices and any package plus extras require human scope/overlap review. Tax treatment is unconfirmed, drafts are not sendable, no payment is due. The displayed first-month sum is illustrative, not a payment schedule. No discounts, deposit terms or VAT assumptions implemented. Draft references are supplied by the caller and validated; uniqueness and persistent allocation remain future work.

## Verified local tests — 3 December 2026
Node v22.16.0: `node --test tests/quotations.test.mjs` — 6 passed, 0 failed. Local copies exactly matched GitHub blob hashes (`src/quotations.js` 6a01af12121fc929658f5b50bd2c2c7ecd4d8fcf; `tests/quotations.test.mjs` 2a5561696e4cb7cb7bcd02ca89ae15cbf29691fb). Covered catalogue count, optional subscriptions, separate recurring totals, quantities, scope flags, invalid input, duplicate prevention and draft reference format.

## Next gates
Design immutable price snapshots, persistent unique references, quote status workflow and audit events; review VAT status and commercial terms with owner; implement authenticated administration, approved document template, explicit sending approval, and tests with synthetic records. Phase 2 privacy, Turnstile and retention verification and Phase 3 live admin authentication remain release dependencies. No merge or deployment; no Cloudflare, VAH Afrika or billing changes.
