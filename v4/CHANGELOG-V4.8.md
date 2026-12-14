# NEXUS.STUDIO V4.8 — Employee Self-Service & Access Control

## Delivered
- Added role resolution for administrator, client and active employee accounts.
- Added `/employee` route with a dedicated self-service workspace.
- Employees can view only tasks assigned to their Firebase Auth UID.
- Employees can submit their own time entries and leave requests; submitted records are immutable to the employee and require administrator review.
- Employees can view only payroll documents assigned to their UID.
- Added Firestore rules for employee account identity, task assignment, time entry, leave and payroll ownership.
- Added employee account provisioning instructions. Public signup cannot assign a role.
- Updated task assignment to use `assigneeId` as the stable UID-based access key.
- Library feature and library-related code intentionally left untouched/deferred.

## Operational requirements
- Deploy Firestore rules before enabling employee access.
- Provision `employeeAccounts/{authUid}` only through a trusted administrator process.
- Test cross-employee isolation in the Firebase Emulator Suite.
- Review employment, payroll, privacy and retention requirements before production.
