# Sales and marketing V1 — development record

Synthetic prospect qualification and marketing planning only. No prospect scraping, contact data collection, outbound messages, publication or ad expenditure. Existing SOCIAL SERVANT ZA Revenue Scout automation is separate; no connection to its results yet.

## Implemented
- src/sales-marketing.js (blob 9b7a9457097af9e526a1c36eb7721c880dab4641): allowlisted synthetic inputs, transparent 100-point scoring (need 35, budget 25, evidence 25, timing 15), duplicate ID detection, batch limit 100, catalogue-backed estimates and zero-budget campaign drafts. Scores are heuristic, not conversion probabilities. Budget band uses its upper bound; actual affordability, package subscription and scope require confirmation. Evidence reviewed is a demo boolean, not independently verified evidence.
- src/sales-pipeline.js (blob 92e77c2f9fe0b72d583f9b55b07462c85ae27caa): persistent synthetic prospect storage, seven-day expiry, optimistic version checks and counts by status.
- migrations/0006_sales_simulations.sql applied to isolated staging D1 after verifying staging DB binding and disabled public access/collection. Two tables, expiry index and guarded transitions/audit triggers. Identified -> qualified -> proposal_ready -> won_simulated, or lost from any nonterminal state. No actual customer acceptance or revenue inferred.

## Verification
Fetched modules executed in Cloudflare tool JavaScript runtime (adapted import/export declarations), with real staging D1 SQL adapter. 18/18 checks passed: score, missing budget, ranking, duplicate batch, non-synthetic rejection, contact fields rejection, locked campaign draft, duplicate stored prospect, skipped conversion rejection, immutable score, qualification, stale update, proposal readiness, simulated conversion, lost transition, expired transition rejection, summary and audit chain. The expiry test used an already terminal lost row; independent active-row expiry test is still needed. All test prospects and events removed, zero remain. Not a deployed Worker runtime test.

## Release gates
No live prospect discovery or external outreach implemented. Require verified source permission, POPIA direct marketing assessment, consent/opt-out controls, authenticated administration, durable retention/purge, actual customer acceptance, real model integration if approved and end-to-end QA. Campaigns only drafts; pricing and claims require review. No production changes, paid activation, payments or VAH Afrika changes. Next: project and delivery management foundation before unified integration.
