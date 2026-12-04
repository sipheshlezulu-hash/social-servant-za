# SOCIAL SERVANT ZA — development handover
Date: 4 December 2026 (SAST)
Status: tested synthetic owner workspace deployed to locked private staging; operational release NOT approved.

## Verified at handover
- Public website: https://social-servant-za.sipheshle-zulu.workers.dev/ — deployment 53fb1f0e-e421-4282-bbb6-6a9970c8e846; public enabled.
- Isolated public demo: https://social-servant-za-demo.sipheshle-zulu.workers.dev/ — deployment 707415e2-4650-478d-8a0e-bb50a10d14af; no data bindings, synthetic browser-only practice.
- Private owner workspace: social-servant-za-staging, version 25586434-2be0-4388-a178-02a56f166743 at 100%; workers.dev and preview URLs disabled. Dedicated staging D1 273325fe-da11-4d80-a574-9dd5518496ef. Both existing secret bindings present. Six activation flags false. Previous staging version 37db2501-ce07-4f31-9b8e-809eac2d4e62 is rollback reference.
- Latest clean CI run 47332863589 passed: 46 native tests, 2 compiled Worker tests, zero known dependency vulnerabilities reported. CI never deploys.
- Source on phase11-integration; production main unchanged. Commercial-v1 paused. Public repo visibility remains unchanged; no secrets or customer data in new commits.
- No paid service activated, no DNS changes, no live collection or payments, no VAH Afrika changes.

## Resume checklist (order matters)
1. Owner completes Cloudflare Zero Trust onboarding on an approved plan and confirms administrator identity. Do not assume Access is enabled or bypass it.
2. Verify Access organization, dedicated staging application/policy, exact origin, audience and approved identity. Protect staging route before enabling any access; ensure unsigned and unauthorized requests fail. Configure only SSZA. Keep production data collection disabled.
3. Activate synthetic owner workspace only after authentication is verified; exercise actual signed-token login and mobile browser workflow. Test quote approval, nonpayable invoice, simulated payment, project milestones and assistant review. Check reporting, audit, stale-write protection and no customer data. Roll back and disable gates if verification fails.
4. Before real operational use, complete privacy/POPIA assessment and approved retention/backup recovery, real CRM and business record model, invoice/tax requirements, genuine payment sandbox, owner acceptance and explicit approval for real collection or payments. AI is rules-only unless separately configured and tested. Projects currently independent of invoices. Do not treat demo or staging figures as actual revenue.
5. Operate SSZA first; document feedback. Resume resale only after owner approval.

## Handover references
- INTERNAL-LAUNCH.md (development decisions, deployment checksum and release gates)
- STAGING-DEPLOYMENT.md (previous deployment and security checks)
- https://github.com/sipheshlezulu-hash/social-servant-za/actions/runs/47332863589
- Commercial roadmap is preserved on commercial-v1; do not merge that branch or start client provisioning.
