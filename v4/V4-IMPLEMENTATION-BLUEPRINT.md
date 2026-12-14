# NEXUS.STUDIO V4 — Final Implementation Blueprint

## Approved product decisions
- Scope: complete agency website + protected admin workspace + client portal.
- Priority: balanced design, engineering and business operations.
- Audience: Pakistan and international clients.
- Source: V3 archive supplied by the owner. V3 is preserved separately in `../v3-preserved/`.
- Design: preserve the V3 restrained premium visual identity; refine its tokens and responsive behaviour rather than replacing it.

## Product surfaces

### Public website
Preserve all V3 routes and content as the baseline. Expand with `/why-nexus`, `/technology`, `/engagement-models`, `/support`, `/resources`, `/status`, `/book-a-call`, and `/request-proposal`. Add homepage credibility, real outcomes, technology ecosystem, engagement models, project journey, client stories and improved estimator sections. Publish only verified clients, testimonials and outcomes.

### Admin workspace
Planned modules: overview, leads/CRM, clients, projects, tasks, proposals, invoices, CMS, testimonials, analytics, activity/audit log, integrations and settings. The current V4 foundation includes a protected sign-in gate, role lookup, live lead/client/project count cards, workspace shell and setup checklist. Other modules are deliberately not represented as complete until their workflows and permissions exist.

### Client portal
Planned modules: secure sign-in, assigned projects, milestones, deliverables, approvals, messages, documents, proposals, invoices and support. The current V4 foundation includes a role-gated client shell and assigned-project list.

### Platform services
Firebase Authentication, Firestore, Cloud Functions or another trusted API, Storage, email notifications, rate limiting, App Check, analytics and monitoring. Never put service-account credentials in Vite environment variables.

## Identity and access model
- `admins/{uid}`: provisioned out-of-band by a trusted operator/server. A document's existence grants admin role; clients cannot create or modify it.
- `clients/{uid}`: client identity/profile. Created by an admin or trusted provisioning process.
- `projects/{projectId}`: admin-managed; client reads are restricted to matching `clientId`.
- Public lead creation remains constrained to a strict allowlist and bounded fields. Lead reads/updates/deletes are admin-only.
- Admin/client UI checks are convenience gates; Firestore Security Rules remain the enforcement boundary.
- Do not enable client-side self-registration into privileged roles.

## International and Pakistan support
- Store money as integer minor units plus ISO 4217 currency code; never store formatted display strings as canonical amounts.
- Keep business timezone explicit; store timestamps in UTC and render in the viewer's selected timezone.
- Localise date/number/currency formatting; support PKR and USD display. Payment providers must be selected only after verifying regional merchant eligibility and settlement requirements.
- English-first content architecture with Urdu localisation readiness and RTL layout testing.
- Avoid assuming legal, tax or payment requirements; obtain jurisdiction-specific review before launch.

## Delivery phases
1. V4 foundation: preserve V3, establish V4 app, access gates, admin/client shells, security baseline and documentation.
2. Public website refinement: responsive fixes, navigation/accessibility, new sections, richer case studies, content/SEO, consultation and estimator.
3. Business operations: CRM pipeline, client records, projects/tasks, proposals/invoices, notifications, audit events and admin CMS.
4. Client experience: project timeline, files, approvals, messages, billing views and support requests.
5. Automation and release: trusted workflows, optional AI assistance, analytics, monitoring, backups, performance, security and end-to-end testing.

## Acceptance gates
- `npm run typecheck` and `npm run build` pass from a clean install.
- V3 directory remains byte-for-byte source-preserved (no edits in this project).
- Admin pages reject unauthenticated and non-admin accounts; client pages reject non-client accounts.
- Firestore rules emulator tests cover public lead creation, admin access, cross-client data denial and role escalation denial.
- Responsive visual regression at 360, 390, 768, 1024 and 1440 CSS px.
- Keyboard-only, screen-reader labels, reduced-motion, contrast and form validation checks.
- Firebase production config, App Check, server-side rate limiting, backups, email delivery, domain, legal copy and monitoring verified before launch.

## Current milestone status
Implemented in this first V4 foundation increment:
- Separate V4 project cloned from V3; original V3 preserved untouched.
- Admin and client route surfaces.
- Firebase Authentication sign-in and role lookup using `admins/{uid}` / `clients/{uid}`.
- Admin overview shell with live Firestore aggregate counts (when Firebase is configured and rules permit).
- Client portal shell with client-scoped project query.
- Initial Firestore rules for role-gated admin/client data.
- New route placeholders for approved public-page expansion.

Not yet implemented/verified: complete CRM editing workflows, projects/tasks CRUD, proposal and invoice generation, CMS, messaging, file upload, email automation, payments, analytics, Cloud Functions/rate limiting, full rules-emulator test suite, production build and browser QA. Do not deploy the V4 rules until tested in a Firebase Emulator and reviewed against the final data model.
