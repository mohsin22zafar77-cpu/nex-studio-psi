# NEXUS.STUDIO V4.4 — Operations completion pass

## Added
- Payroll calculation engine with validated non-negative inputs, gross pay, deduction totals and net pay.
- Payroll period validation (`YYYY-MM`) and payroll record calculation during admin creation.
- Print-ready proposal, statement-of-work and invoice documents with browser Print / Save as PDF support.
- Invoice print view includes paid amount, outstanding balance and payment-stage schedule when present.
- Append-only administrative audit events for record creation, status changes and deletion.
- Admin-only audit log read/create access; audit history cannot be edited or deleted through client rules.
- Audit Log module in the Business OS.

## Important limitations
- Payroll is a calculation aid, not a Pakistan statutory payroll/tax engine. Configure deductions and legal treatment with a qualified local payroll/tax adviser.
- Browser-generated documents are templates, not e-signatures, tax invoices or legal validation. Confirm applicable tax registration, numbering, terms and signatures before issuing.
- Audit events are written from the admin client after a successful record mutation. For tamper-resistant compliance-grade audit, move critical writes to trusted server functions and enforce server-side event creation.
- No payment gateway, automatic bank reconciliation, statutory payroll filing, production multi-tenancy or SaaS self-service billing is included.
