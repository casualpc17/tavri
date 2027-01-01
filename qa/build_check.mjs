import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(join(fileURLToPath(new URL('.', import.meta.url)), '..'));
const DIST = join(ROOT, 'dist');
const HOST = 'https://tavri.mojortop.workers.dev';

const required = [
  'index.html', 'cards-wb.html', 'infografika-ozon.html',
  'privacy.html', '404.html', 'robots.txt', 'sitemap.xml', '_headers',
  'assets/css/styles.css', 'assets/js/app.js', 'assets/favicon.svg',
];

const forbidden = [
  'README.md', 'COPY.md', 'PLAN.md', 'OWNER_DECISIONS.md',
  'QA_REPORT.md', 'REVIEW_ORCHESTRA.md', 'qa', 'scripts',
  'package.json', 'package-lock.json', 'wrangler.jsonc',
];

const failures = [];
for (const path of required) {
  if (!existsSync(join(DIST, path))) failures.push(`Missing public file: ${path}`);
}
for (const path of forbidden) {
  if (existsSync(join(DIST, path))) failures.push(`Internal file leaked into dist: ${path}`);
}

for (const page of ['index.html', 'cards-wb.html', 'infografika-ozon.html', 'privacy.html']) {
  const path = join(DIST, page);
  if (!existsSync(path)) continue;
  const html = readFileSync(path, 'utf8');
  if (html.includes('{{DOMAIN}}')) failures.push(`Unresolved domain placeholder in ${page}`);
  const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i)?.[1];
  if (!canonical || !canonical.startsWith(HOST)) failures.push(`Canonical missing or incorrect in ${page}`);
}

const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
if (sitemap.includes('privacy.html')) failures.push('noindex privacy.html must not be in sitemap');

const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${HOST}/sitemap.xml`)) failures.push('robots.txt sitemap URL is incorrect');

if (failures.length) {
  console.error('Build QA failed:\n- ' + failures.join('\n- '));
  process.exit(1);
}

const countFiles = dir => readdirSync(dir).reduce((sum, name) => {
  const path = join(dir, name);
  return sum + (statSync(path).isDirectory() ? countFiles(path) : 1);
}, 0);

console.log(`Build QA passed: ${required.length} required paths, ${countFiles(DIST)} public files, no internal docs in dist.`);
