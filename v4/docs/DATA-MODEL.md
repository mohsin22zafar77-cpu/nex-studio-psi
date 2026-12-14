# V4 Data Model — Initial Contract

| Collection | Document ID | Core fields | Access |
|---|---|---|---|
| `admins` | Firebase Auth UID | role marker, display name, createdAt | Owner reads own role marker; writes denied from clients |
| `clients` | Firebase Auth UID | displayName, email, createdAt | Admin manages; matching client reads own profile |
| `leads` | Firestore generated ID | name, email, message, source, status, createdAt, optional company/service/budget/timeline/link | Public create with strict validation; admin read/manage |
| `projects` | Firestore generated ID | name, clientId, status, progress, nextMilestone, createdAt, updatedAt | Admin manages; assigned client reads own projects |
| `tasks` | Firestore generated ID | projectId, assigneeId, title, status, dueAt | Admin-only in initial rules |
| `proposals` | Firestore generated ID | clientId, projectId, status, currency, amountMinor, lineItems, createdAt | Admin manage; assigned client get-only |
| `invoices` | Firestore generated ID | clientId, projectId, status, currency, amountMinor, dueAt, createdAt | Admin manage; assigned client get-only |
| `projectMessages` | Firestore generated ID | clientId, projectId, senderId, body, createdAt | Admin and matching client; final validation/schema still required |

Canonical money representation: integer `amountMinor` plus ISO 4217 `currency`. Do not use formatted strings as stored financial values. Store timestamps in UTC. Add schema validation and emulator tests before enabling each collection in production.
