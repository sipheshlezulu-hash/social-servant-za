# Billing documents V1 — 3 December 2026

Created `src/billing-documents.js` to generate printable branded A4 draft quotations and synthetic invoice previews. Preserves source quotation reference, line items, once-off and recurring totals; validates date and amounts; escapes HTML text. No customer details, live payment request, payable invoice, tax invoice, PDF service, customer delivery or HTTP routes. The synthetic acceptance flag is only a demo input, not proof of genuine customer acceptance. Invoice preview date currently copies the quotation issue date for demonstration; real invoices require independent issuance date, numbering, accepted version evidence, VAT review and payment terms.

## Verification
Node v22.16.0: `node --test tests/billing-documents.test.mjs` — 5 passed, 0 failed. Local source and tests matched repository blob hashes: quotations `6a01af12121fc929658f5b50bd2c2c7ecd4d8fcf`, billing documents `844c756570b4e6e85739d14b6049962d7bfa5925`, tests `1ede2e65ab7fb461b0cbf2001273faa6d2e340e7`. Tests cover separate totals, synthetic acceptance gate, amount consistency, HTML escaping, validity dates and non-payable status. Generated two local HTML examples; visual/browser print QA pending.

## Outstanding dependencies
Implement actual customer acceptance evidence, persistent invoice references, independent issuance dates, immutable billing records and audited payments, tax/commercial review and retention. Live admin auth, Turnstile and POPIA release gates remain open. At 19:53 UTC on 3 Dec 2026 original Cron controls remained present before first expected hourly execution. No production change, no paid services activated, no VAH Afrika change.
