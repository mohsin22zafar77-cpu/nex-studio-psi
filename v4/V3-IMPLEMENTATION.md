# NEXUS.STUDIO v3 — Implementation notes

## Versioning
- `nexus-studio-v2/` is the preserved extracted v2 source snapshot.
- `nexus-studio/` is the separate v3 project.
- v3 retains the existing React 19, TypeScript, Vite, React Router and Firebase stack.

## Implemented in this build
- New dark-first design tokens and Apple × Samsung hybrid visual direction.
- Responsive cinematic hero built with CSS geometry (no external 3D model dependency).
- New studio introduction, concept portfolio, capability grid, studio statement, process, estimator and closing CTA.
- Updated navigation styling and Escape-key support for the mobile menu.
- Dynamic document title, meta description, canonical URL, Open Graph and Twitter metadata by route.
- Distinct page compositions for About, Approach, Team, Careers, Industries, Insights, Process, FAQ, Privacy and Terms; corrected a routing issue that previously caused static inner routes to fall back to About content.
- Added a branded 1200×630 Open Graph image.
- Desktop navigation dropdowns now support click/touch as well as hover/focus, with Escape and route-change dismissal.
- Portfolio metrics replaced with explicit concept labels to avoid presenting illustrative numbers as verified outcomes.
- `robots.txt`, updated HTML metadata and `.gitignore`.
- Existing routes, contact forms, estimator, Firebase integration and Firestore rules retained.

## Run locally
1. Install Node.js 20+.
2. Run `npm install` in this directory.
3. Copy `.env.example` to `.env` and add the Firebase web-app configuration.
4. Run `npm run dev`.
5. Run `npm run build` before deployment.

## Firebase
- Set all `VITE_FIREBASE_*` variables for live lead capture.
- Set `VITE_FIREBASE_APPCHECK_SITE_KEY` for the reCAPTCHA v3 App Check provider.
- Deploy Firestore rules with `firebase deploy --only firestore:rules`.
- Public lead creation is allowed by the existing rules; public reads, updates and deletes are denied.
- Configure App Check enforcement in the Firebase console after validating the deployed domain.

## Before public launch
- Confirm the studio's actual legal/business identity and approve the contact email, WhatsApp destination and Lodhran location before launch.
- Approve the contact email and WhatsApp destination; the displayed location is currently Lodhran, Pakistan.
- Replace illustrative portfolio concepts with genuine work or keep the concept disclosure visible.
- Have Privacy and Terms reviewed for the actual business and jurisdictions served.
- Confirm the canonical production domain and use it for absolute social metadata and a production sitemap.
- Run the production build, browser/device QA, Lighthouse and Firestore rules tests in an environment with dependencies and Firebase credentials available.

## Verification note
The source changes are implemented. Dependency installation in the build environment previously timed out and the local `node_modules` directory is incomplete. TypeScript parsing reported no TS1xxx syntax diagnostics, but the full typecheck is blocked by missing React/Vite dependencies. A successful production build, browser/device QA, Lighthouse run and live Firebase submission have not yet been verified. Do not treat this source package as deployment-certified until those checks pass.

## Follow-up engineering pass — 9 December 2026

- Added route-aware metadata for individual service pages and case-study concepts.
- Unknown routes now receive `noindex,follow` rather than inheriting indexable metadata.
- Case-study metadata explicitly identifies the pages as illustrative concepts.
- Canonical URLs, Open Graph and Twitter metadata are refreshed on client-side route changes.

## Verification status

- Source-level route and metadata review completed.
- `npm run build` attempted; it cannot complete in this environment because React, React DOM, React Router and Lucide packages are not installed.
- `npm install --no-audit --no-fund` attempted but timed out while reaching the package registry.
- Browser/device QA, live Firebase submission, Lighthouse and deployment remain pending. Do not treat this package as production-approved until those checks pass.


## Continued engineering pass — 9 December 2026

- Added a keyboard-accessible skip-to-content link and focus-visible treatments for primary interactive elements.
- Added outside-pointer dismissal for desktop navigation dropdowns, explicit `aria-controls` relationships for desktop and mobile navigation, and native hidden-state handling for inactive dropdown panels.
- Kept Escape-key dismissal and route-change dismissal in place.
- Re-ran the local TypeScript project check. It remains blocked by absent React, React Router, Lucide and other npm dependencies; the npm install attempt again timed out. Reported TypeScript JSX/module errors are downstream of those missing packages, so this is not a successful compile.
- Browser QA, Firebase live submission, Lighthouse and production build remain unverified. Do not deploy until dependencies install and these checks pass.


## Hosting hardening pass — 9 December 2026

- Added Firebase Hosting response headers: MIME sniffing protection, strict-origin referrer policy, clickjacking protection, a restrictive Permissions-Policy, and same-origin opener isolation.
- Added long-lived immutable caching for versioned/static assets and no-store caching for the SPA entry document so deployments do not leave users on stale HTML.
- Kept sitemap generation deferred until the canonical production hostname is confirmed; publishing a guessed canonical host would create incorrect SEO signals.
- This is configuration-level hardening only. It has not yet been verified against a live Firebase Hosting deployment.

## Lead-form reliability pass — 9 December 2026

- Added a synchronous in-flight submission guard so rapid repeated submits cannot queue duplicate lead writes while React is still rendering the disabled button state.
- Added `aria-busy` to the form and assertive live announcement semantics for validation/submission errors; success announcements remain polite.
- Added a production-console error when Firebase is configured but the reCAPTCHA v3 App Check site key is missing. Exported `appCheckReady` for diagnostics.
- These are client-side reliability and configuration diagnostics, not a substitute for Firebase Console App Check enforcement or server-side rate limiting.
- Re-attempted `npm install --no-audit --no-fund`; it timed out. `npm run build` therefore remains blocked by missing React/Vite dependencies. No browser, Firebase live, or deployment test is claimed.

## Non-Library completion pass — 9 December 2026

- Kept the Library area out of this pass; completed and refined the other public-facing routes and shared site components. The current source has no Library route or Library page implementation.
- Removed the unrelated personal résumé/profile module and its portrait assets from the v3 public site. The About page now describes the studio rather than exposing a separate individual's name, education, location and employment profile.
- Updated Team copy to describe a project-based specialist network rather than implying a fixed full-time team.
- Reworked portfolio overview copy and case-study narrative to consistently identify the six entries as self-initiated illustrative concepts, not delivered client work or verified outcomes.
- Connected `/pricing` to its dedicated engagement-model page rather than the generic editorial page.
- Added an in-flight submission guard, a honeypot field and accessible busy/error announcements to the project estimator form.
- Updated the visible studio location to Lodhran, Pakistan; verify the exact business contact details before launch.
- The source archive still needs dependency installation, a successful production build, route-by-route browser testing, responsive QA and live Firebase verification. None of those checks are claimed complete.
