import fs from 'node:fs';

const app = fs.readFileSync('src/App.tsx', 'utf8');
const site = fs.readFileSync('src/data/site.ts', 'utf8');
const layout = fs.readFileSync('src/components/Layout.tsx', 'utf8');
const pages = fs.readFileSync('src/pages/Pages.tsx', 'utf8');
const admin = fs.readFileSync('src/platform/Admin.tsx', 'utf8');
const portal = fs.readFileSync('src/platform/Portal.tsx', 'utf8');
const routePaths = new Set([...app.matchAll(/path="([^"]+)"/g)].map(match => {
  const path = match[1];
  return path.startsWith('/') || path === '*' ? path : `/${path}`;
}));
routePaths.add('/'); // The index route inside Layout is the site root.
const links = new Set([
  ...[...site.matchAll(/path:'(\/[^']*)'/g)].map(match => match[1]),
  ...[...layout.matchAll(/to="(\/[^"$]*)"/g)].map(match => match[1]),
  ...[...pages.matchAll(/to="(\/[^"$]*)"/g)].map(match => match[1]),
]);
const dynamicCovered = path => {
  if (routePaths.has(path)) return true;
  if (path.startsWith('/services/')) return routePaths.has('/services/:slug');
  if (path.startsWith('/case-studies/')) return routePaths.has('/case-studies/:id');
  if (path.startsWith('/insights/')) return routePaths.has('/insights/:slug');
  if (path.startsWith('/admin/')) return routePaths.has('/admin/*');
  if (path.startsWith('/portal/')) return routePaths.has('/portal/*');
  if (path.startsWith('/employee/')) return routePaths.has('/employee/*');
  return false;
};
const missing = [...links].filter(path => !dynamicCovered(path));
const checks = [
  ['all static internal links resolve to a declared route', missing.length === 0, missing.join(', ')],
  ['resources page provides downloadable checklists', pages.includes('Download checklist') && pages.includes("path==='/resources'"), 'resource downloads missing'],
  ['admin modules are URL-backed', admin.includes('useNavigate') && admin.includes('navigate(key==='), 'admin deep-link navigation missing'],
  ['client support request history is rendered', portal.includes('supportRequests.map') && portal.includes("read('supportRequests')"), 'client support history missing'],
  ['admin health page calls the protected health function', admin.includes("'getPlatformHealth'") && admin.includes("key:'health'"), 'admin health probe missing'],
  ['public status page calls the public status function', pages.includes('getPublicPlatformStatus') && app.includes('<StatusPage/>'), 'public live status page missing'],
];
let failed = 0;
for (const [name, ok, detail] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ` — ${detail}`}`);
  if (!ok) failed++;
}
if (failed) process.exitCode = 1;
else console.log(`Route and feature audit passed (${checks.length} checks; ${routePaths.size} declared routes; ${links.size} internal links).`);
