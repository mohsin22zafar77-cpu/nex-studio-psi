# Safepay Integration — NEXUS.STUDIO

## Architecture

- Browser: collects product ID and customer contact details only.
- `createSafepayCheckout` callable: reads the published product and authoritative price from Firestore, creates the order and Safepay tracker, obtains a time-based merchant token, and returns the hosted checkout URL.
- Safepay Hosted Checkout: collects payment details outside NEXUS.STUDIO.
- `safepayWebhook`: verifies `X-SFPY-SIGNATURE` using HMAC-SHA512 over the raw request body and the webhook shared secret. It matches the tracker to an order and applies `paid` / `payment_failed` state updates.
- `/payment/success` and `/payment/cancel`: display informational messaging only; neither page can mark an order paid.

## Secrets

Set with `firebase functions:secrets:set`:

- `SAFEPAY_SECRET_KEY`: merchant private API secret.
- `SAFEPAY_PUBLIC_KEY`: merchant public API key used in the tracker payload (`merchant_api_key`).
- `SAFEPAY_WEBHOOK_SECRET`: endpoint shared secret from Developers → Endpoints.

Non-secret environment settings in `functions/.env`:

- `SAFEPAY_ENV=sandbox` (switch to `production` only after merchant approval).
- `APP_ORIGIN=https://your-real-domain`.

Never expose credentials through `VITE_` variables, commit them, or paste them into chat.

## Safepay dashboard setup

Configure the Sandbox endpoint to:

`https://asia-south1-YOUR_FIREBASE_PROJECT_ID.cloudfunctions.net/safepayWebhook`

Subscribe to the payment success and payment failure events supported by your Safepay dashboard. Use the sandbox webhook shared secret. Configure a separate production endpoint/secret after approval.

## Deploy

```bash
cd functions
npm install
npm run build
cd ..
firebase deploy --only functions,firestore:rules,hosting
```

## Test checklist

- [ ] Sandbox product is published with a positive amount and supported currency.
- [ ] Invalid product IDs, unpublished products and invalid customer data are rejected.
- [ ] Browser cannot create or update `/orders` directly.
- [ ] Checkout tracker amount equals the server-read Firestore product price in minor units.
- [ ] Customer is redirected to Safepay Hosted Checkout over HTTPS.
- [ ] Successful test payment sends a webhook with a valid signature and changes only its matching order to `paid`.
- [ ] Invalid signature is rejected.
- [ ] Duplicate webhook event does not double-process an order.
- [ ] Failed payment does not overwrite an already paid order.
- [ ] Return/cancel URL alone never marks an order paid.
- [ ] Safepay merchant approval, production keys and production webhook secret are confirmed before switching to live.

## Scope limits

This is a one-time hosted payment integration foundation. Recurring SaaS subscriptions, automatic digital downloads, refunds, dispute handling, full transaction reconciliation, email receipts and webhook replay tooling remain separate work. A successful local TypeScript syntax check is not a substitute for Cloud Functions build, Firebase Emulator tests, Safepay sandbox testing or production approval.

## V4.7 integration review notes

The implementation was compared against Safepay's published Express Checkout and webhook documentation on 10 December 2026:

- Express Checkout documents `user` as optional. The tracker request therefore no longer sends a fabricated guest shopper token. Hosted checkout collects payer details unless a real Safepay customer token is deliberately created and attached.
- A successful `payment.succeeded` webhook example carries `data.state: "TRACKER_ENDED"`, `data.amount` in the currency's lowest denomination, and `data.currency`. The webhook handler now checks that state and compares the amount/currency with the server-side order before marking it paid.
- A mismatch is held in `payment_review`; it is not automatically fulfilled.
- Safepay's refund examples distinguish partial refunds using `TRACKER_PARTIAL_REFUND` and a remaining balance. The order status now distinguishes partial from full refunds.
- Safepay webhook examples use a top-level `token` as the event identifier. The handler stores and deduplicates that token, and retries processing an event record left unprocessed by an earlier interrupted delivery.

References:
- https://safepay.alihamas.pk/docs/payments/get-started/express-checkout?platform=web
- https://safepay.alihamas.pk/docs/developers/webhooks/webhook-types
- https://safepay.alihamas.pk/docs/developers/webhooks/verify-hmac-signatures

This documentation review does not replace an actual sandbox transaction and webhook test. Verify the manually constructed hosted checkout URL against Safepay's official SDK in the sandbox before accepting real payments.
