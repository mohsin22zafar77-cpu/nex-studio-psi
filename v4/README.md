# NEXUS.STUDIO V4 — Complete Platform Foundation

V4 is a separate development project cloned from the supplied V3 source. The untouched baseline is in `../v3-preserved/`.

## Requirements
- Node.js 20+
- Firebase project with Authentication and Firestore enabled

## Local setup
```bash
npm install
cp .env.example .env
# Add the Firebase Web App configuration to .env
npm run dev
```

## Current routes
- Public V3 routes retained.
- New public routes: `/why-nexus`, `/technology`, `/engagement-models`, `/support`, `/resources`, `/status`, `/book-a-call`, `/request-proposal`.
- Protected admin workspace: `/admin`.
- Protected client workspace: `/portal`.

## Identity provisioning
Enable Email/Password in Firebase Authentication. Create `admins/{uid}` and `clients/{uid}` role documents using a trusted administrative process only. Do not allow public signup to create role documents. `admins/{uid}` existence grants administrator privileges; `clients/{uid}` existence grants client access. The role documents must be created manually in the Firebase Console for development or by a trusted server-side provisioning workflow.

## Firestore model foundation
- `admins/{uid}` — private role marker/profile, server/operator provisioned.
- `clients/{uid}` — client profile and role marker.
- `leads/{leadId}` — public create-only enquiries; admin read/manage.
- `projects/{projectId}` — admin-managed project records; client reads only records where `clientId` matches their UID.
- `tasks`, `proposals`, `invoices`, `projectMessages` — initial access boundaries in rules; final schemas and workflows still need implementation and emulator tests.

## Security notes
- Frontend route guards are not the security boundary. Firestore Security Rules must remain authoritative.
- V4 rules are an initial development baseline and MUST be tested in Firebase Emulator before deployment.
- Provision roles from a trusted environment. Never ship service-account keys in `.env` or browser code.
- Configure Firebase App Check, trusted server-side rate limiting, email notification service, backups, monitoring and production domain before launch.
- The current admin and client screens are foundation shells, not complete CRM/client-management products yet.

## Verification
```bash
npm run typecheck
npm run build
```

Dependency installation timed out in the authoring environment. The clean install, typecheck, Vite build, Firebase Emulator tests and browser QA are therefore still pending and must pass before production use.

See `V4-IMPLEMENTATION-BLUEPRINT.md` for scope, phases, data boundaries and acceptance gates.


## V4.3 BusinessOS Commerce & People

V4.3 adds Firestore-backed internal workflows for leads, clients, projects, tasks, proposals, invoices, expenses, team, agency partners and the product roadmap. See `docs/V4.3-BUSINESS-OPERATIONS.md` for setup, collection model and remaining production work.


## V4.3 BusinessOS increment

- Public digital store at `/store`, backed by the published `storeProducts` catalogue.
- Store orders are created by trusted server-side checkout functions; payment state is updated only after verified Safepay webhooks.
- Admin includes recruitment, employees, attendance, leave, payroll, store catalogue, orders and asset registers.
- Public careers board reads published `jobPosts` and submits constrained `applications`.
- See `docs/V4.3-COMMERCE-PEOPLE.md` and `QA-REPORT-V4.3.md` for data contracts and verification limits.


## V4.3 Finance & Client Workflow

V4.3 adds contract/SOW records, transactions, budgets, invoice payment tracking, project milestones, client-visible proposals/invoices/milestones, client project messaging and owner-controlled SaaS workspace/subscription registers. See `docs/V4.3-FINANCE-CLIENT-SAAS.md` and `QA-REPORT-V4.3.md`. These are operational foundations, not a payment gateway, accounting certification or production-ready multi-tenant SaaS.


## Safepay hosted checkout (V4.5 integration increment)

The public store now calls the `createSafepayCheckout` Firebase callable function. The function reads the published product and its price from Firestore (never trusts a browser-submitted amount), creates a private order, creates a Safepay payment tracker and returns a hosted checkout URL. Customers enter card details only on Safepay's hosted page. The `safepayWebhook` HTTPS function verifies the raw-body HMAC-SHA512 signature using `X-SFPY-SIGNATURE` before marking an order paid. Redirect success pages never mark orders paid.

### Configure sandbox credentials

1. Create a Safepay sandbox merchant account and copy the merchant Public API Key, Private API Secret Key, and webhook endpoint shared secret from the Safepay Developer dashboard.
2. Set Firebase Functions secrets (the CLI prompts for each value):

```bash
firebase functions:secrets:set SAFEPAY_SECRET_KEY
firebase functions:secrets:set SAFEPAY_PUBLIC_KEY
firebase functions:secrets:set SAFEPAY_WEBHOOK_SECRET
```

3. Create `functions/.env` (never commit it) with `SAFEPAY_ENV=sandbox` and `APP_ORIGIN=https://your-domain`. Set the Safepay webhook URL in the Sandbox dashboard to `https://asia-south1-YOUR_FIREBASE_PROJECT.cloudfunctions.net/safepayWebhook` and subscribe to payment success/failure events.
4. Install/build/deploy functions and hosting from the project root: `cd functions && npm install && npm run build`, then `firebase deploy --only functions,firestore:rules,hosting`.
5. Run a sandbox transaction and verify the webhook updates the matching order before enabling any fulfilment. Safepay sandbox and live webhook secrets are different.
6. After Safepay approves the merchant for production, set `SAFEPAY_ENV=production`, use production API credentials and production webhook shared secret, update `APP_ORIGIN`, redeploy and test a low-value live payment.

### Payment security notes

- Never put Safepay secret keys in `VITE_` variables or browser code.
- Firestore clients cannot create or edit orders; trusted Cloud Functions own payment state.
- The webhook signature is verified against the exact raw request bytes with constant-time comparison. Duplicate webhook event IDs are recorded and ignored.
- Redirect return/cancel pages are informational only. Only a verified webhook changes an order to `paid`.
- This increment covers one-time hosted checkout for store products. Recurring subscription billing, automatic digital file delivery, refunds, and full transaction reconciliation are not implemented.
- The current authoring environment did not install Cloud Functions dependencies or execute an emulator/live Safepay transaction. Complete those checks before production use.

See `docs/SAFEPAY-INTEGRATION.md`.

## Vercel deployment (V4.6)

The Vite frontend is configured for Vercel using `vercel.json` (build: `npm run build`, output: `dist`, SPA rewrite). Configure the `VITE_FIREBASE_*` public web-app variables in the Vercel project before expecting Firebase-backed features to work. Do not add Safepay private credentials to Vercel frontend environment variables: they belong in Firebase Functions Secret Manager. Deploy Firebase Functions and Firestore rules separately using Firebase CLI. See `functions/.env.example` and `QA-REPORT-V4.6.md`.

The Vercel account connection does not itself create a Vercel project or deploy this source. Create/link a project to the repository or create a reviewed preview deployment after build verification.


## V4.7 operations update

V4.7 adds time entries, quality checks, change requests, employee onboarding and filtered CSV exports. See `docs/OPERATIONS-V4.7.md` and `QA-REPORT-V4.7.md`. The project remains a single-company BusinessOS; SaaS workspace records do not yet constitute tenant-isolated SaaS. Safepay is one-time hosted checkout only and remains unverified until sandbox testing is completed.

## Employee workspace

The employee self-service area is available at `/employee`. Employee access requires a trusted administrator to provision an `employeeAccounts/{authUid}` record with `status: "active"`. See [Employee Access](docs/EMPLOYEE-ACCESS.md) before enabling this route. Deploy Firestore rules and verify employee-to-employee isolation in the Firebase Emulator Suite before production use.
