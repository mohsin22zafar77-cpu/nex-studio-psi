# Employee self-service access

The employee portal is available at `/employee`. It uses Firebase Authentication and a server-provisioned `employeeAccounts/{authUid}` record. Public registration must never create this record or assign employee access.

## Provision an employee

1. Create/invite the employee in Firebase Authentication using the company-approved invitation process.
2. Copy the new Firebase Auth UID.
3. In Firestore, create `employeeAccounts/{UID}` with:

```json
{
  "displayName": "Employee name",
  "email": "employee@company.example",
  "employeeId": "internal-employee-reference",
  "department": "Delivery",
  "jobTitle": "Web Developer",
  "status": "active",
  "createdAt": "server timestamp"
}
```

4. Assign tasks using `assigneeId: UID`. Employee task queries and rules are restricted to that UID.
5. To suspend access, set `status` to `suspended`; the employee role is no longer granted on the next authentication state refresh.

Only an administrator or trusted server may create, edit or delete employee account records. Do not place passwords, reset tokens, CNICs, bank details or other secrets in this document.

## Employee capabilities

- Read only assigned tasks.
- Read only their own time entries and leave requests.
- Submit time entries and leave requests for manager approval.
- Cannot edit submitted records, approve leave, change payroll or access other employees' records.

## Important deployment note

Deploy the updated Firestore rules before enabling `/employee`. Run emulator tests for admin, employee A, employee B, client and unauthenticated contexts. In particular, verify that employee A cannot query or read employee B's documents and cannot write a different employee UID.
