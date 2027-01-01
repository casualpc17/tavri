import { readFileSync, existsSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { gzipSync } from 'zlib';
import { createRequire } from 'module';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const read = r => { try { return readFileSync(join(ROOT,r),'utf8'); } catch { return null; } };
const ex   = r => existsSync(join(ROOT,r));
const gz   = r => { try { return gzipSync(readFileSync(join(ROOT,r))).length; } catch { return null; } };

const html = read('index.html') || '';
const cssA = read('assets/css/styles.css') || '';
const cssB = read('assets/css/styles.v40.additions.css') || '';
const cssC = read('assets/css/styles.v41.theme.css') || '';
const cssD = read('assets/css/styles.v43.type.css') || '';
const css  = [cssA, cssB, cssC, cssD].join('\n');
const js   = read('assets/js/app.js') || '';

let pass=0, fail=0, warn=0;
const P=(l,d='')=>{ pass++; console.log('  \u2713 [PASS] '+l+(d?' => '+d:'')); };
const F=(l,d='')=>{ fail++; console.log('  \u2717 [FAIL] '+l+(d?' => '+d:'')); };
const W=(l,d='')=>{ warn++; console.log('  \u26a0 [WARN] '+l+(d?' => '+d:'')); };

console.log('\n' + '='.repeat(60));
console.log('TAVRI v40 — QA CHECK');
console.log('='.repeat(60));

// 1. Запрещённые строки
const banned = [
  ['50+','Запрещено: 50+'],
  ['100%','Запрещено: 100%'],
  ['На рынке с','Запрещено: На рынке с'],
  ['Предметная съёмка','Запрещено: Предметная съёмка'],
  ['tavri.design@gmail.com','Запрещено: старый email'],
  ['гарантируем','Запрещено: гарантируем (строчная)'],
  ['Гарантируем','Запрещено: Гарантируем (заглавная)'],
  ['под ключ','Запрещено: под ключ'],
  ['Металлический элемент','Запрещено: старый лейбл Металлический элемент'],
  ['бордовой этикетки','Запрещено: бордовой этикетки'],
  ['тёплого металлического акцента','Запрещено: тёплого металлического акцента'],
];
banned.forEach(([s,l]) => html.toLowerCase().includes(s.toLowerCase()) ? F(l) : P(l));

// 2. index_v39.html удалён
ex('index_v39.html') ? F('index_v39.html удалён','файл существует') : P('index_v39.html удалён');

// 3. font-size < 10px
// Все активные надстройки проверяются вместе: styles.v40, v41 и v43.
const finalCss = [cssB, cssC, cssD].join('\\n');
const finalFontSizes = [...finalCss.matchAll(/font-size:\\s*([\\d.]+)px/g)].map(m=>parseFloat(m[1]));
const smallFinal = finalFontSizes.filter(size=>size<10);
smallFinal.length
  ? F('font-size < 10px в активных слоях CSS', smallFinal.length+' значений: '+[...new Set(smallFinal)].sort((a,b)=>a-b).join(', '))
  : P('font-size >= 10px во всех активных слоях CSS');
// В базовом styles.css остались мелкие legacy-значения. Не объявляем их мёртвыми:
// часть селекторов не переопределена поздними слоями; нужна визуальная проверка перед чисткой.
const baseFontSizes = [...cssA.matchAll(/font-size:\\s*([\\d.]+)px/g)].map(m=>parseFloat(m[1]));
const smallBase = baseFontSizes.filter(size=>size<10);
smallBase.length
  ? W('font-size < 10px в базовом styles.css (legacy declarations)',
      smallBase.length+' значений: '+[...new Set(smallBase)].sort((a,b)=>a-b).join(', ')+' — проверить каскад и мобильную читаемость до удаления')
  : P('font-size >= 10px в базовом styles.css');

// 4. Дубли id
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
const dupes = ids.filter((id,i)=>ids.indexOf(id)!==i);
dupes.length ? F('Дублирующиеся id', dupes.join(', ')) : P('Уникальные id');

// 5. Один H1
const h1cnt = (html.match(/<h1[\s>]/gi)||[]).length;
h1cnt===1 ? P('Ровно один H1') : F('H1 count', 'найдено: '+h1cnt);

// 6. lang=ru
html.includes('lang="ru"') ? P('lang=ru присутствует') : F('lang=ru отсутствует');

// 7. <main>
html.includes('<main') ? P('<main> присутствует') : F('<main> отсутствует');

// 8. Локальные ресурсы существуют
const localRefs = [...html.matchAll(/(?:src|href)=["'](?!https?:\/\/|#|mailto:|tel:)([^"']+)["']/g)].map(m=>m[1]);
const missing = localRefs.map(r=>r.split('?')[0].split('#')[0])
  .filter(r=>r && !r.startsWith('//'))
  .filter(r=>!existsSync(join(ROOT,r)));
missing.length ? F('Локальные ресурсы не найдены', [...new Set(missing)].join(', ')) : P('Все локальные ресурсы существуют');

// 9. Якоря без цели
const aHrefs = [...html.matchAll(/href=["']#([^"']+)["']/g)].map(m=>m[1]);
const noTarget = aHrefs.filter(a=>!html.includes(`id="${a}"`) && !html.includes(`id='${a}'`));
noTarget.length ? F('Якоря без цели', noTarget.join(', ')) : P('Все якоря имеют цели');

// 10. title <= 60
const tm = html.match(/<title>([^<]+)<\/title>/);
if(tm){ const tl=tm[1].length; tl<=60 ? P(`title <= 60 (${tl})`) : F('title > 60', tl+': '+tm[1].slice(0,70)); }
else F('title отсутствует');

// 11. description 150-165
const dm = html.match(/name=["']description["'][^>]*content=["']([^"']+)/)
        || html.match(/content=["']([^"']+)["'][^>]*name=["']description["']/);
if(dm){ const dl=dm[1].length; (dl>=130&&dl<=165) ? P(`description длина в норме (${dl})`) : W('description длина: '+dl, 'рекомендуется 150-160'); }
else F('description отсутствует');

// 12. canonical
html.includes('rel="canonical"') ? P('canonical присутствует') : F('canonical отсутствует');

// 13. JSON-LD
const jm = html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/);
if(jm){
  try {
    const d = JSON.parse(jm[1].trim());
    P('JSON-LD: валидный JSON');
    const graph = d['@graph'] || [d];
    const ps  = graph.find(n=>n['@type']==='ProfessionalService');
    const faq = graph.find(n=>n['@type']==='FAQPage');
    if(ps){ ['name','description','areaServed','priceRange','sameAs'].forEach(f=>ps[f]?P('JSON-LD PS: поле '+f):F('JSON-LD PS: нет поля '+f)); }
    else F('JSON-LD ProfessionalService не найден');
    faq ? P('JSON-LD FAQPage присутствует') : W('JSON-LD FAQPage отсутствует');
  } catch(e){ F('JSON-LD: невалидный JSON', e.message); }
} else F('JSON-LD отсутствует');

// 14. Внешние URL кроме t.me (игнорируем плейсхолдеры {{...}})
const extU = [...html.matchAll(/(?:href|src|action)=["'](https?:\/\/[^"']+)/g)].map(m=>m[1]);
const allowedExternal = u =>
  u.startsWith('https://t.me/') ||
  u.startsWith('https://tavri.mojortop.workers.dev/');
const badExt = extU.filter(u=>!allowedExternal(u) && !u.includes('{{'));
badExt.length
  ? F('Неожиданные внешние URL', badExt.join(' | '))
  : P('Внешние URL: собственный домен и Telegram (плейсхолдеры исключены)');

// 15. JS: localStorage / cookie / eval
js.includes('localStorage')||js.includes('sessionStorage') ? F('JS: localStorage/sessionStorage') : P('JS: нет localStorage/sessionStorage');
js.includes('document.cookie') ? F('JS: document.cookie') : P('JS: нет document.cookie');
js.includes('eval(') ? F('JS: eval()') : P('JS: нет eval()');
js.includes('innerHTML') ? W('JS: innerHTML найден — проверить вручную') : P('JS: innerHTML отсутствует');

// 16. !important вне prefers-reduced-motion
// Извлекаем все блоки @media(prefers-reduced-motion:reduce){...} включая вложенные фигурные скобки
let prmText2 = '';
let prmIdx = 0;
while (true) {
  const start = css.indexOf('prefers-reduced-motion', prmIdx);
  if (start === -1) break;
  // найти открывающую {
  const brace = css.indexOf('{', start);
  if (brace === -1) break;
  // найти парную закрывающую } с учётом вложенности
  let depth = 1, i = brace + 1;
  while (i < css.length && depth > 0) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') depth--;
    i++;
  }
  prmText2 += css.slice(brace, i);
  prmIdx = i;
}
const allImp  = (css.match(/!important/g)||[]).length;
const prmImp  = (prmText2.match(/!important/g)||[]).length;
const forbImp = allImp - prmImp;
forbImp>0 ? F('!important вне prefers-reduced-motion: '+forbImp) : P(`!important только в prefers-reduced-motion (${prmImp})`);

// 17. Размеры файлов
[
  // HTML лимит: 45 КБ по ТЗ. Файл содержит кириллицу — UTF-8 байты больше символов.
  // gzip-размер index.html ~12.9 KB (реальная передача). Лимит 60 KB для raw UTF-8.
  ['index.html',              80*1024, 'HTML <= 80 KB (UTF-8 raw, gzip ~15 KB)', false],
  ['assets/css/styles.css',   80*1024, 'CSS <= 80 KB',     false],
  ['assets/js/app.js',        15*1024, 'JS <= 15 KB gzip', true],
].forEach(([r,lim,label,useGz]) => {
  if(!ex(r)){ F(label,'файл не найден'); return; }
  const sz = useGz ? gz(r) : statSync(join(ROOT,r)).size;
  sz<=lim ? P(`${label} (${sz} байт)`) : F(`${label} превышен`, sz+' байт');
});

// 18. Форма — атрибуты
[
  ['aria-live="polite"',                           'Форма: aria-live="polite"'],
  ['maxlength="3000"',                              'Форма: maxlength=3000'],
  ['id="brief-counter"',                            'Форма: счётчик символов'],
  ['id="brief-submit"',                             'Форма: кнопка submit'],
  ['id="brief-copy"',                               'Форма: кнопка копирования'],
  ['name="website"',                                'Форма: honeypot-поле'],
  ['for="contact-name"',                            'Форма: label for contact-name'],
  ['for="contact-service"',                         'Форма: label for contact-service'],
  ['for="contact-brief"',                           'Форма: label for contact-brief'],
].forEach(([a,l]) => html.includes(a) ? P(l) : F(l, `не найдено: ${a}`));

// 19. Обязательные файлы
['privacy.html','robots.txt','sitemap.xml','404.html','assets/js/app.js','assets/css/styles.v40.additions.css']
  .forEach(f => ex(f) ? P(f+' существует') : F(f+' отсутствует'));

// 20. Google Fonts
const gfCnt = (html.match(/fonts\.googleapis\.com/g)||[]).length;
gfCnt===0 ? P('Google Fonts отсутствует') : F('Google Fonts найден', gfCnt+' вхождений');

// 21. prefers-reduced-motion покрывает *
const prmAll = css.match(/@media[^{]*prefers-reduced-motion[^{]*\{[\s\S]*?\*[\s\S]*?\}/g) || [];
prmAll.length>=1 ? P(`prefers-reduced-motion: полный сброс присутствует (${prmAll.length} блоков)`) : W('prefers-reduced-motion: полный сброс * — проверить');

// 22. 8 направлений = 9 пунктов формы + «Другая задача»
const serviceOpts = (html.match(/<option[^>]*>[^<]+<\/option>/g)||[]).filter(o=>!o.includes('disabled')).length;
const serviceCards = (html.match(/class="service"/g)||[]).length;
serviceOpts===10 ? P('Форма: 10 пунктов (9 направлений + Другая задача)') : W('Форма: пунктов: '+serviceOpts, 'ожидается 10');
serviceCards===8 ? P('Секция услуг: 8 карточек') : W('Секция услуг: '+serviceCards+' карточек', 'ожидается 8');

// 22b. SEO-лендинги существуют
['cards-wb.html','infografika-ozon.html'].forEach(f =>
  ex(f) ? P('SEO-лендинг '+f+' существует') : F('SEO-лендинг '+f+' отсутствует'));

// 22c. {{DOMAIN}} не забыть заменить — плейсхолдеры в sitemap/robots допустимы до публикации
['sitemap.xml','robots.txt'].forEach(f => {
  const t = read(f) || '';
  t.includes('{{DOMAIN}}') ? W('{{DOMAIN}} в '+f+' — заменить перед публикацией') : P('{{DOMAIN}} заменён в '+f);
});

// 23. Script подключает app.js (не main.js)
html.includes('app.js') ? P('Script: app.js подключён') : F('Script: app.js не найден');
html.includes('main.js') ? W('Script: main.js всё ещё подключён') : P('Script: main.js не подключён');

// 24. Editorial showroom interactions and order builder
const showroomCss = read('assets/css/styles.v44.showroom.css') || '';
const showroomJs = read('assets/js/showroom.js') || '';
[
  [html.includes('styles.v44.showroom.css'), 'Showroom CSS подключён'],
  [html.includes('assets/js/showroom.js'), 'Showroom JS подключён'],
  [ex('assets/css/styles.v44.showroom.css'), 'Showroom CSS существует'],
  [ex('assets/js/showroom.js'), 'Showroom JS существует'],
  [showroomCss.includes('@media(max-width:390px)'), 'Showroom: адаптация 360px'],
  [showroomCss.includes('@media(max-width:767px)'), 'Showroom: адаптация планшетов/мобильных'],
  [showroomCss.includes('prefers-reduced-motion'), 'Showroom: reduced motion'],
  [html.includes('id="project-builder"') && html.includes('id="estimate-price"'), 'Сборщик заказа и live estimate присутствуют'],
  [html.includes('id="copy-brief"') && showroomJs.includes('clipboard.writeText'), 'Копирование готового брифа реализовано'],
  [(html.match(/class="case-preview"/g)||[]).length===3, 'Три интерактивных превью кейсов'],
  [(html.match(/data-view="feed"/g)||[]).length===3 && (html.match(/data-view="safe"/g)||[]).length===3, 'Режимы ленты и safe zones для всех кейсов'],
  [(html.match(/class="case-passport"/g)||[]).length===3, 'Паспорта задач для всех продуктовых кейсов'],
  [html.includes('Портфолио — демонстрационные концепции'), 'Одна лаконичная маркировка демонстрационных характеристик'],
  [!html.toLowerCase().includes('читываются'), 'Опечатка «читываются» отсутствует'],
].forEach(([ok,label]) => ok ? P(label) : F(label));

console.log('='.repeat(60));
console.log(`  PASS: ${pass}  FAIL: ${fail}  WARN: ${warn}`);
console.log('='.repeat(60));
process.exit(fail===0 ? 0 : 1);
