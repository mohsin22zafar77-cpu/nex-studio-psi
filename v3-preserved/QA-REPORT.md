# NEXUS.STUDIO V3 — QA Report

Date: 10 Dec 2026. **Read this first:** the sandbox used for this work had **no internet access**, so `npm install` could not reach the registry. The real toolchain (Vite, React Router, Lucide, Firebase SDK, Tailwind/PostCSS, `@types/react`) was never installed. Consequently the official `tsc`, lint, `vite build` and Lighthouse were **not run**, and screenshots come from a **preview build with stand-in libraries** (see §8). Nothing below claims otherwise.

Legend: ✅ Passed (executed) · ❌ Failed · ⚪ Not tested · 🔑 Needs your credentials/authorization

## 1. Original project structure
`nexus-studio/` (v3: Vite + React + TypeScript + Tailwind directives + Firebase; `src/components`, `src/pages`, `src/data`, `src/lib`, `public`, `firestore.rules`, `firebase.json`) and `nexus-studio-v2/` (27 files). **No lockfile** was present in v3. `public/images/` is empty in v3 (no source references to `/images/` exist).

## 2. Dependencies installed
⚪ None installed — registry unreachable (`ENOTFOUND registry.npmjs.org`). Package manager = npm (no lockfile; none generated because it could not be resolved offline). 🔑 Run `npm install` locally to create `package-lock.json` and commit it.

## 3. Bugs / gaps discovered
1. No lockfile (non-reproducible installs).
2. No pages for individual insight articles, careers application, or project inquiry; `/insights/:slug` fell to 404.
3. Careers form was an embedded contact form tagged `source: 'contact'`, so careers leads were indistinguishable from sales leads.
4. Route changes did not reset scroll position.
5. Skip-link sat after the header (not the first focusable element).
6. Pricing, Process, FAQ and Project inquiry were not reachable from navigation/footer.
7. No structured data, no sitemap generation.
8. Hero visual had `aria-label` without a role.
9. Insights copy lived inline in a page component (not reusable by SEO/sitemap).

## 4. Fixes applied
All items above, specifically: new data-driven `insights` (original editorial copy, no client results/testimonials), routes `/insights/:slug`, `/careers/apply`, `/project-inquiry`; `LeadForm` rewritten with `contact | inquiry | careers` variants, optional portfolio link validation, honeypot, duplicate-submit guard, `aria-live` status; scroll-to-top on navigation; skip-link first; nav/footer links; per-page SEO + JSON-LD (Organization, WebSite, Article, Service) derived from the serving origin; `scripts/generate-sitemap.mjs` (runs in `npm run build`, needs `SITE_URL`); Firestore rules extended (`link` field, `inquiry`/`careers` sources).

## 4b. Light theme redesign (requested after first delivery)
The v3 dark theme was converted to a **light, clean, minimal** theme: the dark colour layer of `src/styles.css` was remapped programmatically (neutrals inverted, accents darkened for contrast), then a hand-written refinement layer was appended (soft lavender/peach/sky gradient mesh, SVG paper-grain texture, SVG orbit/arc art on heroes and the closing CTA, dot-grid, frosted-glass header/cards, ink-coloured primary buttons). All textures are CSS/SVG data URIs, no new image files. The previous dark stylesheet is saved at `docs/styles.dark-theme.backup.css` for rollback. ✅ Automated contrast scan (WCAG AA thresholds, 21 routes, 1440px): all findings fixed except two scanner false positives (gradient-clipped text and `color-mix()` text, checked visually). ✅ Overflow/console/network audit re-run after the redesign: 0 findings (21 routes × 8 viewports). ⚪ Dark-mode toggle not implemented; Lighthouse/real-font rendering not tested.

## 4c. SaaS-level pass (v3.3)
Added: dismissible announcement bar; interactive tabbed product showcase (Discover/Define/Create/Evolve) with realistic UI states (loading skeletons, complete/in-progress badges, checklist, component default/hover/focus/disabled/loading states, chart); bento "How we work" grid with SVG art; engagement-model cards; FAQ accordion on the homepage; Work filters + search with result count and empty state; Insights topic filter; toast notifications (form success); error boundary fallback page; back-to-top; services grid re-balanced (3+2); nested-container misalignment fixed; stronger focus/hover/active states. No invented clients, testimonials, prices or metrics; all showcase data is labelled "Sample data / illustrative".
Executed checks (preview build): ✅ 168-load layout audit 0 findings; ✅ contrast scan clean (2 known scanner false positives); ✅ functional test: announcement dismiss, 4 tabs + arrow-key wrap, accordion, back-to-top, work filter/search/empty/reset, insights filter, form error state without backend. ⚪ Not tested: toast success path (needs a working Firestore), real keyboard/screen-reader testing, Lighthouse.

Mobile menu re-checked at 390×844 and 360×800: opens, icon switches to X, links navigate and close the menu, no horizontal overflow. Fixed: menu now caps to viewport height and scrolls inside itself on short/landscape screens; Escape closes it. ⚪ Not changed: menu pushes content down (no backdrop/scroll-lock).

Dropdown menus (desktop, Work / Services / Studio) opened and inspected: ✅ open/close via click, Escape and outside click; ✅ hover, keyboard-focus outline. Missing CSS found and added: open-state trigger highlight with rotating chevron, current-page indicator (dropdown links now use `NavLink`; the parent trigger is highlighted when the route is inside the group), glass panel with entry animation, hover/transition polish, max-height + internal scroll on short viewports, reduced-motion handling. Verified on `/services/branding` (Branding marked current, Services trigger highlighted). ⚪ Hover-to-open (open on pointer hover) is not implemented; menus open on click.

## 5. New features
Insight article pages (3 notes), Careers introduction page, Project inquiry page, sitemap generator, JSON-LD. Added later: sticky in-page `SectionNav` (service detail and case study pages; active-section highlight, reduced-motion aware) and a stat strip on `/services` using only real content counts (5 capabilities, 4 phases, 6 concepts, remote-first) — no invented metrics. Structure was inspired by the text/structure of the Xiaomi, vivo and Infinix product pages the user shared; their visual design could not be viewed (no internet in sandbox), so no visual styling was copied.

## 6. Pages verified (preview build only — see §8)
Rendered with exactly one `<h1>`, correct `<title>` and canonical: `/`, `/work`, `/case-studies/veloce`, `/services`, `/services/product-design`, `/about`, `/approach`, `/team`, `/careers`, `/careers/apply`, `/industries`, `/insights`, `/insights/clarity-is-the-most-valuable-feature`, `/contact`, `/project-inquiry`, `/process`, `/pricing`, `/faq`, `/privacy`, `/terms`, `/nope-404`.

## 7. Responsive testing
✅ (preview build) 21 routes × 8 viewports (1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800) = 168 page loads (re-run after the SectionNav/stat-strip additions: still 0 findings) via Playwright/Chromium. Checked per load: horizontal overflow, unclipped elements beyond viewport, page errors/console errors, failed requests, `<h1>` count. **0 findings.** I additionally inspected screenshots visually (insight article, careers apply). ⚪ Not exhaustively eyeballed: every route at every viewport (only the screenshot set was reviewed, and only some of it by eye). Animations, dropdown hover states and real fonts were not assessed.

## 8. What "preview build" means
esbuild bundle of the unmodified v3 `src/`, with: `react-router-dom`, `lucide-react`, `firebase/*` replaced by small **stand-in modules** (generic circle icon instead of real Lucide glyphs; minimal router; Firebase no-op), Tailwind directives replaced by a minimal CSS reset, Google Fonts import removed (fallback fonts). Harness is not part of the project. Real icons/fonts/preflight may change appearance slightly; layout conclusions are indicative, not final.

## 9. Production build / TypeScript / lint
⚪ `tsc -b`: not run (no `@types/react`). ⚪ `vite build`: not run. ⚪ lint: none configured in the project. ✅ Only things executed: esbuild transpile+bundle of the app succeeded with no errors; `node --check` on the sitemap script. esbuild does **not** type-check, so type errors in my edits are possible. 🔑/next step: `npm install && npx tsc -b && npm run build` locally and send me any error.

## 10. Lighthouse
⚪ Not run.

## 11. Firebase
⚪ Firestore writes not tested (no SDK, and no fake leads submitted to production). ✅ Behaviour with Firebase unconfigured: form shows a friendly error and no crash; client validation works (empty-field validation, success/error states observed). Rules edited but **not run in the emulator** ⚪. 🔑 Actions for you: create/confirm Firebase project and fill `.env`; deploy `firestore.rules`; register reCAPTCHA v3 and set `VITE_FIREBASE_APPCHECK_SITE_KEY`; enforce App Check only after verifying in Console; test with the Firestore Emulator or a staging project.

## 12. Known limitations
- Items marked ⚪ above.
- Legal pages are starter copy requiring legal review. Portfolio items are labelled fictional concepts. Contact details (WhatsApp, address) come from your existing source and were not verified.
- `public/images/` empty; no image optimisation work possible/needed beyond existing SVG/JPG (og-image.jpg ~76 KB).
- Production domain unknown: canonical/OG/JSON-LD use runtime origin; static HTML has no per-page meta for crawlers that skip JS (consider prerendering).
- Native `<select>` styling looks lighter than inputs on the dark theme (cosmetic, not changed).

## 13. Deployment
1. `npm install` (commit the generated `package-lock.json`).
2. Copy `.env.example` → `.env`, fill Firebase values.
3. `npx tsc -b && SITE_URL=https://<your-final-domain> npm run build`.
4. `firebase deploy --only firestore:rules,hosting` (🔑 requires `firebase login`).
5. Verify in a browser, then run Lighthouse and the emulator tests.
