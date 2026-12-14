# Phase 4 — Client Experience

## Delivered in source
- Client workspace now groups assigned projects, progress, milestones, proposals, invoices and outstanding balances.
- Shared project resources are published as HTTPS document links in `projectFiles`; clients can query only their own published resources.
- Client sign-offs use `clientApprovals` and the trusted `submitClientApproval` callable. The callable verifies the signed-in active client, checks ownership and pending state in a transaction, writes one immutable decision per approval, and updates the approval state atomically.
- Project messaging remains client-scoped; client messages are bounded and append-only from the client side.
- Private support requests are created in `supportRequests` with a strict allowlist, bounded subject/message, and server timestamp; only admins can update or delete them.
- Admin workspace has management modules for client files, approvals, support requests and system alerts.

## File handling boundary
This phase deliberately uses admin-published HTTPS links as the file-delivery mechanism. It does not enable Firebase Storage uploads because no Storage rules, retention policy, malware scanning, file-size policy or upload authorization model existed in the supplied baseline. Do not publish private files through public or guessable URLs. A future upload implementation must add Storage rules and test cross-client isolation before enabling uploads.

## Required staging checks
- Client A can read only Client A's projects, milestones, invoices, proposals, files, approvals, messages and support requests.
- Client B and anonymous users cannot read Client A records.
- Client A cannot create or alter files, approvals, decisions, invoices, proposals or another client's messages.
- Approval callable rejects unauthenticated users, inactive clients, foreign approval IDs, stale approvals and duplicate decisions.
- Admin can publish/unpublish links and process support requests.
