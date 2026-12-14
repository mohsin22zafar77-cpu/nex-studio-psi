# NEXUS.STUDIO V4.7 — Business Operations & Payment Integrity

## Added
- Time Entries module for employee/project work logs and billable-hour tracking.
- Quality Checks module for QA reviews, defects and sign-off records.
- Change Requests module for scope-change estimation and approval tracking.
- Employee Onboarding module for agreements, access, equipment and training checkpoints.
- CSV export for the currently selected module and filtered records. Export escapes spreadsheet formula-leading cells.
- Pure operating helpers for delivery contribution economics, hiring cash coverage and work-hour calculations.

## Safepay corrections
- Removed a fabricated shopper token from payment tracker creation; Safepay documents the `user` field as optional.
- Webhook success now uses the documented `data.state === TRACKER_ENDED` payload shape.
- Successful webhook events are checked against the stored order amount and currency before an order is marked paid. Mismatches move to payment review.
- Webhook merchant API key is checked when present.
- Partial refunds are distinguished from full refunds using the documented tracker state/balance.

## Important limitations
- This is still a single-company BusinessOS. Workspace/subscription collections are an owner-managed register, not production multi-tenancy.
- Safepay remains one-time hosted checkout. No recurring SaaS subscription charging or automated digital delivery is included.
- No payment can be treated as live-ready until merchant credentials, sandbox tests, webhook delivery, Firebase deployment and production checks pass.

## V4.7.1 — Employee self-service completion
- Added a role-verified `/employee` workspace for active employee accounts.
- Added employee-only task visibility, time-entry submission, leave requests and private pay-statement viewing.
- Added Firestore ownership rules for `employeeAccounts`, assigned tasks, employee time entries, leave requests and payroll records.
- Employee access is explicitly provisioned by trusted administrators; public sign-up cannot grant employee privileges.
- Added `docs/EMPLOYEE-ACCESS.md` with provisioning and deployment requirements.
