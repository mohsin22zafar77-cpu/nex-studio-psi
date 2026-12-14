# NEXUS.STUDIO V4.6 — Vercel deployment foundation and payment hardening

- Added `vercel.json` for Vite builds, SPA route rewrites, and baseline security/cache headers.
- Added `.vercelignore` so preserved V3, local secrets, generated output and dependency folders are not deployed with V4.
- Added a reusable TypeScript syntax-check script covering both browser and Firebase Functions source.
- Hardened Safepay checkout setup with the required shopper reference and entry mode fields, stricter checkout token parsing, and checkout-host validation.
- Tightened webhook state transitions to Safepay's documented `payment.succeeded`, `payment.failed`, and `payment.refunded` events; added event-header support and duplicate event handling.
- Bumped package version to 4.6.0.

## Deployment boundaries

The Vercel account is connected, but the authenticated Vercel team currently has no projects. Vercel deployment is intentionally not triggered from this source snapshot because a full dependency install/typecheck/build has not passed and production Firebase public configuration is not present. Firebase Cloud Functions and Firestore remain a separate backend deployment from the Vercel frontend.
