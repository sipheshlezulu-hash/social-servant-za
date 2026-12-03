# Cloudflare deployment

Connect the existing social-servant-za Worker to this GitHub repository, main branch, root directory /, build command exit 0, deploy command npx wrangler deploy. Public assets are served from public/. Verify the existing workers.dev URL after deployment. No backend or paid bindings are required. The enquiry form is local only.

## Deployment verification
Production remains static and the enquiry form must not transmit customer data. Phase 2 changes are reviewed separately on `phase2-secure-enquiries`. This documentation-only change exercises the main-branch automatic build trigger without changing public assets or runtime configuration.
