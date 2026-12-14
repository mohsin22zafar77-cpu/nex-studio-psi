# V4 Role Provisioning (Development)

The application intentionally does not expose public role registration.

## Create an administrator
1. In Firebase Console, open Authentication and create an Email/Password user for the studio operator.
2. Copy that user's immutable UID.
3. In Firestore, create `admins/{UID}` (document ID must exactly match the Auth UID).
4. Add only non-secret profile metadata such as `displayName` and `createdAt` if desired.
5. Sign in at `/admin` using that account.

## Create a client
1. Create/invite an Email/Password user in Firebase Authentication using the trusted studio process.
2. Create `clients/{UID}` with document ID equal to the Auth UID.
3. Add a minimal profile (for example `displayName`, `email`, `createdAt`).
4. Create projects with `clientId` equal to that UID to make them visible in that client's portal.
5. Sign in at `/portal`.

## Important
- Never let an unauthenticated visitor write `admins` or `clients` role documents.
- Do not expose Firebase service-account keys in browser code or `VITE_*` variables.
- For production, replace manual provisioning with a trusted server-side invitation/provisioning workflow, MFA for administrators, audit logging and account recovery controls.
- Test all rules in Firebase Emulator before deploying. These notes do not replace a security review.
