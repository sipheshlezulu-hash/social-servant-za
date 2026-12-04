# Amabhuto v0.1

Simulation-only portfolio demo, not an emergency service. Worker: `amabhuto-demo`, module: `worker.js`, compatibility date: `2025-11-01`. Deployment is manual via Cloudflare Workers module upload; GitHub automatic deployment is not configured.

## Smoke tests
- GET `/` returns the dashboard; GET `/api/health` returns simulation mode and no storage.
- Simulate a perimeter alert, acknowledge and resolve it; check counters.
- Switch to Connect, toggle demo sharing, simulate SOS; no messages are sent.
- Shield: simulate camera outage and restore it. Reset clears state.
- Refresh clears state. Unknown routes return 404 and unsupported methods 405.

## Production gates
Before handling real personal data: independent security review, authentication and tenant isolation, revocable consent, abuse safeguards, retention/deletion controls, audit logging, POPIA review, qualified security partners and tested emergency workflows. No real GPS, cameras, notifications, drone or police connections are implemented.
