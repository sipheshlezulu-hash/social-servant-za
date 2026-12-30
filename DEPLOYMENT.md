# Cloudflare deployment

Connect the existing social-servant-za Worker to this GitHub repository, main branch, root directory /, build command exit 0, deploy command npx wrangler deploy. Public assets are served from public/. Verify the existing workers.dev URL after deployment. The ranked game uses the existing D1 database; no new paid bindings are required. The enquiry form remains local only.

## Deployment verification
Production assets remain static except for the opt-in ranked API; the enquiry form must not transmit customer data. Phase 2 changes are reviewed separately on `phase2-secure-enquiries`. This documentation-only change exercises the main-branch automatic build trigger without changing public assets or runtime configuration.

## Commercial integration
The corporate catalogue connects to Social Servant Cloud's public /commercial planner and /demo launcher. The quote planner prepares local downloads only. No customer collection, online payments or tenant provisioning is activated by this change.

## Signal Sprint ranked pilot
Ranked endpoints are opt-in pseudonymous gameplay, not customer collection. Practice remains browser-local and free. The existing corporate D1 database is reused at the free-plan database-count limit. Apply `migrations/0002_signal_sprint.sql` only to Social Servant ZA DB before deploying; enquiry collection remains disabled. Worker routes only ranked game requests to the game API; static assets remain asset-first. Daily cleanup retains game rounds for 56 days; Monday 00:00 SAST resets weekly rankings and credits. Global 500 ranked starts/day and 10 starts/player/day (UTC) limit database growth. Browser token is random; only its SHA-256 hash and generated alias are stored. No IP, email, contact, custom profile text, or cash redemption. Client trace replay and timing bounds are checked server-side; automated play remains possible, so the pilot is not prize-ready. To roll back, revert the commit to the previous static asset configuration; keep the new tables intact unless explicitly instructed otherwise.


## Customer growth milestone — Business Studio
The public site now includes a browser-only guided service recommender, published-price estimate calculator, downloadable text estimates and a user-initiated website share action. The rule-based consultant is not a live AI model. No form submission, customer registration, tracking, additional service binding, paid upgrade, DNS change, payment or marketing publication is introduced. Prices mirror the public catalogue; update both when changing published prices. Run `node tests/business-studio.test.mjs` and `node tests/signal.test.mjs` before deploy. Live AI, customer CRM, redeemable loyalty rewards and acquisition publishing require separate approval and controls. Roll back by reverting the milestone commit.


## Commercial Intelligence pilot
Live Cloudflare Workers AI uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. Apply migration 0003 to the existing Social Servant ZA D1 database. Eight predefined topics, eight new inference attempts maximum per UTC day (one atomic D1 claim per topic), 200 output tokens per call, answer caching, seven-day cleanup. No free-text, contact data or user identifiers sent to inference. The owner approved a tightly capped pilot that may incur small usage charges; account billing scope remains unavailable. Do not expand the cap without approval. Set COMMERCIAL_AI_ENABLED=false to stop calls. On-device Gemini Nano uses the browser Prompt API on supported devices with user-triggered download. The public commercial lab is a local anonymous demo: no customer records, no real invoice or tax invoice, no external publication, no checkout. Marketing text is draft only. Existing ranked rewards remain virtual. Run node tests/commercial.test.mjs plus the previous tests; rollback by reverting this commit. Existing enquiry collection stays disabled.
