# Operations additions — V4.7

## Time Entries
Record employee, project, task, work date, hours, billable flag and notes. The admin form rejects zero, negative and greater-than-18-hour entries. These are operational records, not a statutory timesheet or attendance-compliance system.

## Quality Checks
Record reviewer, checklist, result, defects and review date before staging delivery or final handover. Keep acceptance evidence and client sign-off in the project record or approved document store.

## Change Requests
Log the requesting client, requested change, estimated hours, quote and approval decision. Do not begin out-of-scope work until the authorised client approver accepts the price and schedule in writing.

## Employee Onboarding
Use onboarding tasks to track signed terms, identity/work eligibility checks where applicable, company account provisioning, least-privilege access, equipment issue, policy acknowledgement and first-week training. Store sensitive identity documents only in approved restricted storage, not in general notes.

## CSV export
The Export CSV action exports the current module's loaded rows after the current search filter. Treat the resulting file as confidential business data. CSV formula-leading cells are prefixed to reduce spreadsheet formula injection risk.

## Hiring cash gate
`hiringGateCovered(availableCommittedCash, monthlyRoleCost, 3)` returns true only when committed available cash covers three full months of role cost. Do not count unsigned pipeline or uncollected invoices as available cash.

## Delivery economics
`calculateDeliveryEconomics` calculates price less labour, direct costs and QA allowance. Contribution is before overhead, tax and founder compensation; it is not net profit.
