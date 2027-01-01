import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

const publicFiles = [
  'index.html',
  'cards-wb.html',
  'infografika-ozon.html',
  'privacy.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  '_headers',
];

for (const file of publicFiles) {
  if (!existsSync(join(ROOT, file))) {
    throw new Error(`Required public file is missing: ${file}`);
  }
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

for (const file of publicFiles) {
  cpSync(join(ROOT, file), join(DIST, file));
}

cpSync(join(ROOT, 'assets'), join(DIST, 'assets'), { recursive: true });

console.log(`TAVRI build complete: ${publicFiles.length} public root files + assets/ → dist/`);
