# V4.8 Phase 1–3 Hardening Changes

## Phase 1 — Identity, role and payment-state security
- Client portal role resolution now rejects suspended client records.
- Admin client records can be provisioned against the exact Firebase Auth UID using the `authUid` field.
- Admin employee records can provision/update `employeeAccounts/{uid}` using `authUid`; status changes synchronize portal access.
- Employee deletion removes the linked employee account document.
- Firestore order documents are read-only to clients and administrators; only trusted Cloud Functions (Admin SDK) may create or mutate order/payment state.
- The Admin orders screen is read-only; payment status cannot be manually changed or deleted from the browser.

## Phase 2 — Submission validation and abuse controls
- Public lead submissions now use the `submitPublicLead` callable function.
- Public job applications now use the `submitJobApplication` callable function.
- Server functions normalize and validate names, emails, messages, sources and portfolio URLs before writing with the Admin SDK.
- Transactional per-IP/per-email rolling limits are applied to public submissions.
- Direct client Firestore create permissions for `leads` and `applications` are removed; Admin UI writes remain permitted.
- Temporary rate-limit documents include `expiresAt`; Firestore TTL policy is configured in `firestore.indexes.json`.

## Phase 3 — Checkout and payment integrity
- Safepay checkout creation has transactional per-IP/per-email rolling limits (5 attempts per 10 minutes).
- App Check enforcement is enabled for production callable functions, including public submission and checkout functions.
- The existing webhook signature verification, server-side product price lookup, amount/currency validation and transaction-based order status updates are retained.
- Browser-side order writes are blocked by Firestore rules.

## Additional reliability fixes
- Employee date defaults use local calendar date instead of UTC date.
- Syntax-check traversal now includes nested `lib` source folders and can run from either the root package or Functions package.
- Package identity and Admin UI labels now consistently identify V4.8.

## Deployment notes
- Deploy Firestore rules, indexes/TTL policy and Functions together.
- Configure `VITE_FIREBASE_APPCHECK_SITE_KEY` and register/enforce the matching Firebase App Check provider before production callable functions are used.
- Existing client/employee accounts should be migrated to exact Firebase Auth UIDs; populate `authUid` on their Admin records.
- Firestore TTL policy activation can take time after deployment.
- Safepay sandbox and live webhook tests are still required; these code changes do not constitute a live payment certification.
