# Internal launch priorities — 4 December 2026 SAST

Owner direction: pause client provisioning, white-labeling and resale. Preserve commercial-v1 branch without further development. Use Social Servant ZA as first operational user and prove the system before productising it.

## Internal quotation workflow
Added explicitly synthetic storeDraft option (test reference, seven-day expiry); src/quotation-workflow.js uses verified administrator identity, exact origin and POST origin checks, bounded JSON payload, strict allowlisted inputs, synthetic references only, list limited to 50 active drafts, optimistic review/approval transitions, printable draft preview. No actual customer contact fields, quote dispatch, customer acceptance or live payments. Connected to existing staging authentication and private Worker source; QUOTATION_WORKFLOW_ENABLED=false, existing flags remain off. New endpoint GET/POST /api/admin/quotation-workflow. GET with reference returns printable HTML; no browser editing UI yet. The actor is derived from authenticated subject, not caller payload. Existing quotation store default remains unchanged. The new feature is not deployed.

Added tests/quotation-workflow.test.mjs for real local D1 lifecycle with injected synthetic admin, flags, origin, invalid or oversized fields, catalogue estimates, marked and unmarked drafts, stale transitions, audit, expired records and non-payable preview. CI run 47325550460 initiated; result to verify before release.

## Launch sequence
1. Choose and verify secure owner-only authentication without requiring paid Zero Trust onboarding; provider setup and owner identity require confirmation. Do not open private staging unauthenticated.
2. Finish practical owner dashboard including forms for protected quotation operations, CRM with appropriate privacy and roles, and project tasks; retain human approval before external actions.
3. Verify draft-to-invoice-to-project lifecycle and production data integrity, backups and retention. Real customer records and delivery require privacy and security checks.
4. Confirm tax and invoice requirements, payment-provider sandbox and business bank setup before accepting live payments.
5. Owner operational pilot and real usage feedback, then review resale.

No production, staging or demo deployments, account setup, paid services, DNS changes, live customer collection, or VAH Afrika changes. Synthetic QA only.

CI follow-up: run 47325550460 completed successfully; native local D1 quotation lifecycle and access checks passed, total 45 Node tests and 2 compiled Worker smoke tests. No dependency vulnerabilities reported. Build only, no deployment. Auth provider activation and browser UI still pending.
