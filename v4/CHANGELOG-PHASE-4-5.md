# NEXUS.STUDIO V4.8 — Phase 4 & 5

## Phase 4 — Client Experience
- Expanded the client workspace with published project resource links, formal client approvals and private support requests.
- Added server-transactional approval handling with ownership, active-client and pending-state validation; decisions are immutable and duplicate decisions are rejected.
- Added admin workspace modules for files, approvals and support requests.
- Tightened Firestore rules for client ownership, published HTTPS resource links, bounded support requests and server-only approval decisions.
- Added the composite index required for client-owned published file queries.
- File binary upload remains intentionally disabled pending Firebase Storage security, malware scanning and retention controls.

## Phase 5 — Automation & Release
- Added an Asia/Karachi daily scheduled scan for overdue invoices and milestones, creating deduplicated admin alerts without changing financial or delivery records.
- Added an App Check-protected, admin-only Firestore health callable.
- Added admin alert review module and deny-by-default access to system alert writes from clients.
- Added GitHub Actions quality workflow for frontend and Cloud Functions install, syntax, typecheck and build steps.
- Added staging, backup/restore, monitoring, security, payment and release acceptance guidance.

## Verification limits
- TypeScript syntax transpilation: 29 frontend/shared TS/TSX files passed; 1 Functions TS file passed.
- JSON parse checks passed for frontend/functions package files, Firebase config and Firestore indexes.
- Full TypeScript typecheck, Vite build, Functions build, Firebase Rules compile/emulator tests, browser E2E, scheduled-function deployment, backup restore drill and Safepay tests remain unverified in this environment.
- Do not treat this source package as production-certified until the Phase 5 release gates pass.
