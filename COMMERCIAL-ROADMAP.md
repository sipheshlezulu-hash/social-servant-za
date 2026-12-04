# SSZA Business OS — Commercial product roadmap

## Architecture decision
Proposed initial commercial model: one reusable source platform, separate Worker and D1 database per approved client, rather than shared customer tables. Each environment must have independent credentials, identity audience, administrator allowlist, backups, audit trail, retention configuration and resource ownership. No new resources provisioned. At larger scale assess costs and alternatives; do not assume free-tier capacity for paying customers.

## Milestone 13.1: synthetic environment planning
src/client-environments.js accepts bounded allowlisted synthetic demo requests; produces non-executable configuration plans for Starter, Professional and Enterprise. Rejects duplicate slugs/database IDs in a batch and known SSZA production/staging database IDs plus supplied reserved IDs. The registry of all existing customer/VAH resources is not yet implemented: input IDs are placeholders, and a trusted resource inventory and collision checks are required before provisioning. All public, admin, collection, payment, AI and retention activation switches false. Context helper only checks an identity asserted by an independently verified upstream authenticator; not itself authentication, not yet wired to routes. No client data, passwords or credentials. Seven test bodies passed in Cloudflare JS harness with adapted imports/exports and equivalent assertions. Commercial CI run 47324227083 started for native verification; check its conclusion separately.

## Release gates
1. Review repository visibility and licensing before proprietary product release. Current repository is public; no change made. Do not commit secrets, client data or proprietary content without agreed source-control policy.
2. Build trusted resource registry and actual independent local database isolation tests; then safe synthetic client provisioning with verified inventory. No paid service or DNS activation without approval.
3. Establish low-cost secure authentication; Cloudflare Access account onboarding deferred by owner. Evaluate alternative identity providers against current pricing and security requirements, not bypass authentication.
4. Implement functional client CRUD, quotation-to-invoice-to-project workflow, approvals, role-based authorisation, audit logging, backup/recovery, POPIA review and retention controls.
5. Verify genuine payment sandbox and AI provider integrations. Customer data collection and live payments remain disabled until approvals and tests.
6. Establish licensing, subscription terms, support scope, service level, ownership and onboarding acceptance before selling live service.

## Commercial hypotheses (not approved final pricing)
Starter R9,950 + R499/month; Professional R24,950 + R1,499/month; Enterprise from R49,950 + R2,999/month. Proposed founding-client restricted Starter offer R7,500 + R499/month. Validate labour, usage, support, tax and contribution before commitment. Current demonstration is a separate browser-only synthetic sales preview, not a deliverable production SaaS.

No production, staging, demo or VAH Afrika infrastructure modified; no customer onboarding or payment collection. Next: verify actual independent data stores and authenticated client boundaries locally, then design alternative authentication and onboarding after policy review.

## Native CI follow-up
Run 47324227083 completed successfully: locked install, native Node tests (51), compiled Worker HTTP tests (2), staging dry run and dependency audit. No deployment. These are planning and context tests, not actual client database isolation tests.
