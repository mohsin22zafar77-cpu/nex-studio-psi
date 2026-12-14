# QA Report — V4.5 Safepay Integration

## Passed
- TypeScript/TSX transpilation syntax scan: 25 files, zero syntax diagnostics.
- Safepay integration source and Firebase deployment configuration added.
- Firestore order writes restricted to Admin SDK / trusted functions; admin can read/manage orders.
- Browser checkout reads product ID only; backend fetches published product and authoritative amount/currency.
- Return/cancel routes are informational only.
- Webhook HMAC uses raw request bytes, SHA-512 and timing-safe comparison.
- Webhook deduplication and paid-state idempotency implemented.

## Not run / release blockers
- `npm install` for `functions/` timed out.
- Full frontend TypeScript typecheck and production Vite build not run.
- Cloud Functions TypeScript build not run.
- Firestore Emulator rules tests not run.
- Safepay sandbox credentials were not available; tracker creation, hosted checkout URL and webhook signature were not tested against a real sandbox account.
- Live merchant approval and production transaction not performed.

## Required before launch
Follow `docs/SAFEPAY-INTEGRATION.md`; install dependencies, build/deploy functions, configure Firebase App Check for production, configure Safepay sandbox webhook, test successful/failed/duplicate/invalid-signature flows, then complete merchant approval before switching to production.
