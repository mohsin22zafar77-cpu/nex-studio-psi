// Generates dist/sitemap.xml and appends a Sitemap line to dist/robots.txt.
// Usage (after `vite build`):  SITE_URL=https://your-domain.example node scripts/generate-sitemap.mjs
// No production domain is assumed: without SITE_URL the script skips generation and exits successfully.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const site = (process.env.SITE_URL || '').replace(/\/$/, '');
if (!/^https?:\/\/[^\s/]+/.test(site)) {
  console.log('[sitemap] SITE_URL not set - skipped. Set it to your final https:// domain before launch.');
  process.exit(0);
}
const src = readFileSync(new URL('../src/data/site.ts', import.meta.url), 'utf8');
const grab = (re) => [...src.matchAll(re)].map((m) => m[1]);
const paths = [
  '/', '/work', '/services', '/pricing', '/store', '/about', '/approach', '/team', '/careers', '/careers/apply',
  '/industries', '/insights', '/process', '/faq', '/contact', '/project-inquiry', '/privacy', '/terms',
  ...grab(/\{slug:'([a-z0-9-]+)',name:/g).map((s) => `/services/${s}`),
  ...grab(/\{id:'([a-z0-9-]+)',name:/g).map((s) => `/case-studies/${s}`),
  ...grab(/\{slug:'([a-z0-9-]+)',title:/g).map((s) => `/insights/${s}`),
];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(paths)].map((p) => `  <url><loc>${site}${p === '/' ? '/' : p}</loc></url>`).join('\n')}\n</urlset>\n`;
writeFileSync(new URL('../dist/sitemap.xml', import.meta.url), xml);
const robots = new URL('../dist/robots.txt', import.meta.url);
const base = existsSync(robots) ? readFileSync(robots, 'utf8').trimEnd() : 'User-agent: *\nAllow: /';
writeFileSync(robots, `${base}\nSitemap: ${site}/sitemap.xml\n`);
console.log(`[sitemap] wrote ${new Set(paths).size} URLs for ${site}`);
