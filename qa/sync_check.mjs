import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = 'C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work';
const html = readFileSync(join(ROOT,'index.html'),'utf8');

const jm = html.match(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/);
const d = JSON.parse(jm[1].trim());
const faq = d['@graph'].find(n=>n['@type']==='FAQPage');

const jsonQ = faq.mainEntity.map(q=>q.name);
const htmlQ = [...html.matchAll(/<summary>([^<]+)<\/summary>/g)].map(m=>m[1]);

console.log('JSON-LD вопросов:', jsonQ.length);
console.log('HTML FAQ вопросов:', htmlQ.length);
console.log('Только в HTML:', htmlQ.filter(q=>!jsonQ.includes(q)).join(' | ') || 'нет');
console.log('Только в JSON-LD:', jsonQ.filter(q=>!htmlQ.includes(q)).join(' | ') || 'нет');

// Сверка текстов ответов простым поиском подстроки
let mismatch = 0;
faq.mainEntity.forEach(q => {
  const answer = q.acceptedAnswer.text;
  const idx = html.indexOf('<summary>' + q.name + '</summary>');
  if (idx === -1) { console.log('нет summary для:', q.name); mismatch++; return; }
  if (!html.includes(answer)) {
    console.log('РАСХОЖДЕНИЕ ответа для:', q.name.slice(0, 50));
    mismatch++;
  }
});
console.log(mismatch === 0 ? 'Ответы JSON-LD и HTML синхронизированы' : 'Расхождений: ' + mismatch);

// Контрольные метрики текстов
const desc = (html.match(/name="description"[^>]*content="([^"]+)"/)||[])[1]||'';
console.log('desc len:', desc.length);
console.log('«по договорённости»:', (html.match(/по договорённости/g)||[]).length);
console.log('«согласуем»:', (html.match(/согласуем/g)||[]).length);
console.log('«обсуждаем»:', (html.match(/обсуждаем/g)||[]).length);
console.log('«понятн»:', (html.match(/понятн/g)||[]).length);
console.log('fonts dir подключён через additions.css:', readFileSync(join(ROOT,'assets/css/styles.v40.additions.css'),'utf8').includes('../fonts/'));
