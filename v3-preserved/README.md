# NEXUS.STUDIO — React + Firebase starter

Premium multi-page agency portfolio built with React, TypeScript, Vite, Tailwind and Firebase Firestore.

## Pages included
1. Home `/`
2. Work `/work`
3. Case study detail `/case-studies/:id` (6 portfolio stories)
4. Services overview `/services`
5. Product design `/services/product-design`
6. Web development `/services/web-development`
7. Branding `/services/branding`
8. AI & automation `/services/ai-automation`
9. Growth marketing `/services/growth-marketing`
10. About `/about`
11. Approach `/approach`
12. Team `/team`
13. Careers `/careers`
14. Industries `/industries`
15. Insights `/insights`
16. Contact `/contact`
17. Process `/process`
18. Pricing `/pricing`
19. FAQ `/faq`
20. Privacy `/privacy`
21. Terms `/terms`
22. 404 fallback

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Add Firebase Web App configuration to `.env` using the `VITE_FIREBASE_*` names. Create a Firestore database and deploy the included rules. Configure a reCAPTCHA v3 App Check site key as `VITE_FIREBASE_APPCHECK_SITE_KEY` for production. The public website has no visitor accounts. Leads are intentionally write-only from the website; review them in Firebase Console → Firestore Database → `leads`. A secure custom admin dashboard would require a separate admin-only sign-in or trusted server endpoint, neither of which is enabled in this no-auth build:

```bash
firebase deploy --only firestore:rules
npm run build
firebase deploy --only hosting
```

## Before production
- Replace all illustrative case study metrics and fictional client/project descriptions with verified, approved work. Do not present concept metrics as audited results.
- Replace the starter privacy/terms content with jurisdiction-appropriate legal copy reviewed by counsel.
- Confirm Firebase App Check is active in the Firebase Console before enabling enforcement.
- Add rate limiting / abuse monitoring (for example a callable Cloud Function or trusted edge endpoint); Firestore rules validate shape but do not provide robust rate limiting.
- Configure authorized domains, analytics/consent as appropriate, email notifications for new leads, backups and monitoring.
- Public Firestore client configuration is not a secret; never put service-account credentials in frontend environment variables.

## Pages and routes

- `/` Home + interactive project estimator
- `/work` Portfolio overview
- `/case-studies/:id` Six case-study detail routes (`veloce`, `aether`, `lumina`, `kinetix`, `stratos`, `synthetix`)
- `/services` Services overview
- `/services/product-design`
- `/services/web-development`
- `/services/branding`
- `/services/ai-automation`
- `/services/growth-marketing`
- `/about`, `/approach`, `/team`, `/careers`, `/industries`, `/insights`
- `/process`, `/pricing`, `/faq`, `/contact`, `/privacy`, `/terms`
- Unknown paths show a branded 404 page.

## Lead data and admin access (no visitor authentication)

Every contact or proposal submission is written to the Firestore `leads` collection with a server timestamp and `new` status. The website is deliberately write-only: public clients cannot list, read, edit or delete submissions. The project owner reviews and manages leads in Firebase Console → Firestore Database → `leads`, using their Google account's Firebase project permissions. Do not add a public Firestore read rule to make an admin screen work. A custom in-site admin dashboard needs a separate admin-only identity check (Firebase Authentication with an allow-listed admin, or a trusted server endpoint); without that, a private dashboard cannot be secured.

## Production launch checklist

1. Create a Firebase project and Web App; copy its web config into `.env` (never commit `.env`).
2. Create Firestore in production mode and deploy `firestore.rules` with `firebase deploy --only firestore:rules`.
3. Register the production website in Firebase App Check, create a reCAPTCHA v3 site key, and set `VITE_FIREBASE_APPCHECK_SITE_KEY` before building. Verify valid traffic first, then enable App Check enforcement for Cloud Firestore.
4. Install dependencies and run `npm run build`. The build should complete with no TypeScript errors before deployment.
5. Deploy Hosting with `firebase deploy --only hosting` and test a real enquiry on the live domain.
6. Configure Firebase budget alerts, backups/exports, monitoring and a spam-response process. Firestore rules and a honeypot are basic safeguards, not a robust rate limiter; use a trusted server/Cloud Function for stronger abuse controls at scale.
7. Replace illustrative portfolio names, metrics and outcomes with approved real case studies. Have privacy and terms reviewed for the operating jurisdictions.

## Local environment

Copy `.env.example` to `.env` and fill in the Firebase Web App values. Firebase client configuration is public by design; never place service-account keys or private credentials in `VITE_*` variables.

## Hosting security and caching

Firebase Hosting adds baseline response headers (nosniff, Referrer-Policy, frame denial, Permissions-Policy and COOP). Static assets receive immutable one-year caching; `index.html` is served with no-store directives to avoid stale SPA entrypoints. These headers still need verification on the deployed domain.

## V3 SEO behavior

Route metadata is updated during client-side navigation. Service detail routes use their service-specific descriptions, case-study routes are labelled as illustrative concepts, and unknown routes are marked `noindex,follow`. Canonical URLs are based on the current deployment origin; configure the final hosting domain before launch and verify the rendered metadata on the deployed site.

### Current verification status (9 Dec 2026)
The lead form now guards against rapid duplicate submissions and exposes accessible busy/error states. Production App Check configuration emits a clear console error when the site key is missing. These changes do not replace Firebase Console enforcement or server-side rate limiting. Dependency installation still times out in the current environment, so TypeScript compilation, Vite production build, browser QA and live Firebase submission remain unverified.

## Current v3 scope notes

- The Library area is intentionally excluded from this delivery, as requested. The other public-facing pages and shared site components are included in this source package.
- About describes NEXUS.STUDIO as a studio; unrelated personal résumé/profile content and portrait assets have been removed from the v3 public site.
- Team copy describes a flexible specialist network, not a claim of a fixed full-time staff roster.
- Portfolio entries are illustrative concepts only. Replace them with approved work before presenting them as client case studies.
- The `/pricing` route now renders the dedicated engagement-model page.
- The estimator and contact form both guard against duplicate submissions and include basic client-side honeypot/accessibility handling. This does not replace trusted server-side rate limiting.
