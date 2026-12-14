# NEXUS.STUDIO V4.5 — Safepay Hosted Checkout

## Added
- Safepay hosted checkout through a Firebase callable Cloud Function.
- Server-side product and price lookup; browser-submitted prices are never trusted.
- Server-generated order records and Safepay payment trackers.
- Sandbox/production API host selection.
- Verified Safepay webhook handler using raw-body HMAC-SHA512 and constant-time comparison.
- Webhook event deduplication and order state transitions for successful/failed payments.
- Payment return/cancel pages that never treat browser redirects as proof of payment.
- Firestore rules now reserve order creation and payment-state writes for trusted server code; admin read/manage remains.
- Setup guide for Firebase Secrets, webhook registration, deployment and test checklist.

## Not included / not verified
- No merchant credentials were supplied or configured.
- No Safepay sandbox or live transaction was run.
- Cloud Functions dependencies could not be installed in the authoring environment; Cloud Functions typecheck/build and Firebase Emulator tests remain pending.
- Production merchant approval, webhook setup and production keys remain the account owner's actions.
- Recurring SaaS billing, refunds, dispute workflows, automatic digital delivery and complete reconciliation remain future work.
