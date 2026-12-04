# DALA Studio v0.1

Independent Cloudflare Worker for Social Servant ZA. Local browser mode renders three deterministic SVG concepts and exports SVG or 2x PNG. Local mode is not AI and does not interpret free-text creative direction. Private AI mode uses Workers AI for structured creative direction, not raster image synthesis. Layouts and symbols remain constrained templates.

Routes: GET /, GET /health, GET /self-test, POST /api/design (disabled by default).

Deploy worker.js as ES module, compatibility date 2026-12-05, Workers AI binding AI, plain text AI_ENABLED=false. No storage, no payment, no custom DNS. Set STUDIO_TOKEN as a Worker secret and enable AI_ENABLED only after billing, quota enforcement and access approval. Never commit secrets. Public preview only serves local templates; test using fictional data. No customer intake authorized. No VAH Afrika resources touched.

Before production: test live model and malformed responses, add global request/usage caps, authenticated sessions, approval-based creative revision and data policy, actual visual QA and typography bounds, original symbol generation, transparent and monochrome SVG, print-ready PDF, licensed fonts and optional image generation. No trademark clearance or print certification claimed.
