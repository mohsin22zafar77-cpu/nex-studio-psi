# Phase 5 — Automation & Release

## Delivered in source
- `dailyOperationsScan` is a trusted scheduled Cloud Function, configured for 08:00 Asia/Karachi. It creates deduplicated admin alerts for overdue invoices and milestones; it does not alter commercial records or send unapproved client communications.
- `getPlatformHealth` is an App Check-protected, admin-only callable that returns a minimal Firestore health snapshot without secrets or customer data.
- `systemAlerts` is admin-readable only and is surfaced in the admin workspace for review.
- Firestore indexes include the client file query. TTL cleanup for rate-limit records remains configured in `firestore.indexes.json`.
- A GitHub Actions quality workflow installs dependencies and runs frontend typecheck/build plus Functions build on pushes and pull requests.
- Existing append-only admin audit logs, server-side rate limits, App Check gates and Firestore deny-by-default rules remain in place.

## Operations required before release
1. Configure Firebase App Check for the production web app and verify callable enforcement.
2. Deploy rules, indexes and Functions to a staging project first; confirm the scheduled function has Cloud Scheduler permissions and billing enabled.
3. Configure automated Firestore exports/backups to a private, access-controlled Cloud Storage bucket, set retention, and perform a restore drill. No backup bucket or retention period is assumed by this code.
4. Configure Firebase/Google Cloud error reporting, alerting, uptime checks and log retention. The health callable is a probe, not a full external uptime monitor.
5. Verify domain, email delivery, legal/privacy notices, data retention, regional payment eligibility and Safepay sandbox/live webhooks.
6. Run the Firebase Emulator Suite rules tests and browser E2E suite against admin, two clients, two employees and anonymous sessions.
7. Test mobile/responsive, accessibility, performance and real-device upload/download behavior. File uploads remain disabled in this release.
8. Review AI assistance separately before enabling it. No client content is sent to an AI provider in this phase.

## Release gate
A green syntax check is not a production certification. Release only after clean dependency installs, frontend and Functions builds, emulator authorization tests, browser E2E, restore drill, monitoring verification and payment-provider sandbox tests all pass.
