import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const read = path => readFileSync(join(ROOT, path), 'utf8');
const html = read('index.html');

const jm = html.match(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/);
if (!jm) throw new Error('JSON-LD block is missing');
const data = JSON.parse(jm[1].trim());
const nodes = Array.isArray(data['@graph']) ? data['@graph'] : [data];
const faq = nodes.find(node => node['@type'] === 'FAQPage');

if (faq) {
  const jsonQ = faq.mainEntity.map(q => q.name);
  const htmlQ = [...html.matchAll(/<summary>([^<]+)<\/summary>/g)].map(m => m[1]);
  console.log('JSON-LD вопросов:', jsonQ.length);
  console.log('HTML FAQ вопросов:', htmlQ.length);
  const missingHtml = jsonQ.filter(q => !htmlQ.includes(q));
  const missingJson = htmlQ.filter(q => !jsonQ.includes(q));
  if (missingHtml.length || missingJson.length) {
    throw new Error('FAQ mismatch: HTML-only=' + missingJson.join(' | ') + '; JSON-LD-only=' + missingHtml.join(' | '));
  }
  faq.mainEntity.forEach(q => {
    if (!html.includes(q.acceptedAnswer.text)) {
      throw new Error('FAQ answer mismatch: ' + q.name);
    }
  });
  console.log('FAQ HTML и JSON-LD синхронизированы.');
} else {
  const visibleFaq = /<summary[\s>]/i.test(html);
  if (visibleFaq) throw new Error('Visible FAQ exists but FAQPage JSON-LD is missing.');
  console.log('FAQ schema omitted: no visible FAQ section.');
}

const desc = (html.match(/name="description"[^>]*content="([^"]+)"/) || [])[1] || '';
console.log('description length:', desc.length);
console.log('Cormorant self-hosted:', read('assets/css/styles.v40.additions.css').includes('../fonts/'));
