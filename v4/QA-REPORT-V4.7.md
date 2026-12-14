# V4.7 QA Report

## Checks completed in this build session
- ZIP source restored from the Library V4.6 archive; source archive passed `unzip -t`.
- TypeScript/TSX syntax transpilation: 26 source files, zero syntax diagnostics (global TypeScript transpiler).
- Added Firestore rules for time entries, QA checks, change requests and onboarding tasks; all four collections are admin-only.
- Safepay webhook payload handling updated to match the current published Safepay Express Checkout and webhook documentation.
- CSV export helper includes formula-injection mitigation.

## Not run / not certified
- Full TypeScript project typecheck and Vite production build: not run (project dependencies are not installed in this workspace).
- Firebase Functions dependency build and Firestore emulator/rules tests: not run.
- Browser UI, responsive, accessibility and end-to-end tests: not run.
- Safepay sandbox transaction, webhook delivery, refund and live merchant verification: not run.
- Vercel deployment: not created.

## Release blockers
1. Install dependencies and run `npm run typecheck` and `npm run build`.
2. Run `npm --prefix functions install` and `npm --prefix functions run build`.
3. Run Firestore emulator tests for public, client and admin access.
4. Configure Firebase environment and Safepay Secret Manager values.
5. Test success, failed, retry, amount mismatch, currency mismatch and partial/full refund webhook cases in sandbox.
6. Verify the exact hosted checkout URL with Safepay's official SDK or sandbox before accepting payments.
7. Confirm that role provisioning, backups, data retention, privacy notice and legal/accounting workflows are in place.

**Status: development build; not certified for production payments or multi-tenant SaaS.**
