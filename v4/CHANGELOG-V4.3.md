# NEXUS.STUDIO V4.3 — BusinessOS Finance & Client Workflow

## Added
- Finance operations modules: transactions, budgets and cash planning.
- Commercial records: contracts/SOWs and expanded proposal and invoice fields.
- Invoice payment tracking fields for paid amount, balance and the 50/30/20 schedule convention.
- Project milestones with client-visible milestone records.
- Client workspace sections for projects, milestones, invoices, proposals and project messages.
- Client-originated project messages with owner-side moderation and status handling.
- SaaS control-plane starter records for workspaces and subscriptions; provisioning remains administrator-controlled.
- Overview finance indicators derived from recorded invoices and expenses.

## Security
- Clients can list only their own proposals, invoices and milestones using `clientId == auth.uid` queries.
- Client message creation is restricted to their own UID, bounded message length and server timestamp.
- Contracts, transactions, budgets, workspace and subscription records remain admin-only.

## Important limitations
- No payment gateway, automatic reconciliation, tax-compliant invoice numbering, PDF generation, e-signature, payroll engine, tenant self-service provisioning or subscription billing has been implemented.
- Financial indicators are operational summaries of entered records, not audited accounting statements.
- SaaS workspace/subscription collections are administrative foundations, not a complete multi-tenant product. Existing app data model is still single-company and requires tenantId enforcement before external tenants are onboarded.
