# V4.8 QA Report

## Completed checks
- Restored source archive integrity: passed.
- TypeScript/TSX syntax transpilation using the globally installed TypeScript compiler: 29 files, zero syntax diagnostics.
- Firestore rules delimiter/balance check: passed.
- Employee portal route and role gates statically inspected.
- Employee self-service writes are UID-bound and restricted to submitted time entries / pending leave requests.
- Library feature intentionally not modified.

## Not completed / not certified
- `npm install --no-audit --no-fund` timed out in this environment.
- Full TypeScript project typecheck and Vite production build not run.
- Cloud Functions dependency build not run.
- Firebase Emulator Suite rules tests not run.
- Browser, mobile responsive, accessibility and end-to-end tests not run.
- Safepay sandbox/live payment tests not run.
- Production deployment not performed.

## Required before production
1. Install dependencies in a network-enabled environment; run `npm run typecheck` and `npm run build`.
2. Run `npm --prefix functions install` and `npm --prefix functions run build`.
3. Deploy Firestore rules to a staging Firebase project and test admin, employee A, employee B, client and anonymous access.
4. Verify that employees cannot read or modify another employee's tasks, time entries, leave requests or payroll.
5. Test Safepay checkout and webhook cases against the merchant's sandbox, including duplicate events, amount/currency mismatch and refunds.
6. Configure Firebase secrets, app origin, App Check, backups, monitoring and retention policies.

**Status: development source; not production-certified.**
