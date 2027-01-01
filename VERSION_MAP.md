# VERSION_MAP.md — TAVRI v43.1

> **Справка устарела:** ниже зафиксировано состояние v40. Текущий код рабочей ветки подключает `styles.css`, `styles.v40.additions.css`, `styles.v41.theme.css` и `styles.v43.type.css`; JS находится в `assets/js/app.js`. Проверять фактическую реализацию по файлам, а не по историческим утверждениям этого документа.

## 1. Актуальная архитектура — v43.1

- `index.html` — главная страница и источник позиционирования TAVRI.
- CSS подключается в порядке: `styles.css` → `styles.v40.additions.css` → `styles.v41.theme.css` → `styles.v43.type.css`.
- `assets/js/app.js` — единственный общий скрипт главной страницы: меню, портфолио-слайдеры, форма заявки.
- `cards-wb.html`, `infografika-ozon.html`, `privacy.html` и `404.html` используют те же актуальные CSS-слои.
- `qa/check.mjs` — статические проверки; запускается командой `npm test`.
- Текущая рабочая ветка: `tavri-redesign`. `main` не изменяется до отдельной проверки и согласования.

Следующие разделы документа содержат историческую сверку этапа v40 и не должны считаться описанием текущего HTML/JS без повторной проверки.

---

## 2. Сверка HTML ↔ CSS ↔ JS

### 2.1 Классы/id в редакционном HTML без правил в CSS

| Селектор в HTML | Есть в CSS | Примечание |
|---|---|---|
| `#top` | да (`#top{scroll-margin-top:0}`) | ок |
| `#main-content` | нет правил | id для skip-link, не нужен CSS |
| `#brief-form` | нет правил | таргет JS, не нужен CSS |
| `#contact-name`, `#contact-service`, `#contact-brief` | нет | id полей формы |
| `.contact-telegram` | да (v37-блок) | ок |
| `.hero-visual`, `.visual-top`, `.visual-core`, `.visual-word`, `.visual-mark`, `.visual-overline`, `.visual-bottom`, `.hero-proof` | да | ок |

### 2.2 Классы в CSS без упоминания в редакционном HTML (мёртвые правила)

| Класс | Файл | Статус |
|---|---|---|
| `.hero-art`, `.art-caption`, `.microproof`, `.work-grid`, `.work-card`, `.work-meta` | styles.css | Мёртвые — остатки v21-v29. Удалить. |
| `.hero-art:before`, `.hero-art img` | styles.css | Мёртвые — остатки v23-v26. Удалить. |
| `.board-tile`, `.board-index`, `.board-motif`, `.board-palette`, `.board-info`, `.case-board`, `.case-board-2`, `.case-board-3` | styles.css | Мёртвые — v29. Удалить. |
| `.urban-slides`, `.urban-slide` | styles.css | Мёртвые — v26. Удалить. |
| `.statement`, `.statement p`, `.statement .eyebrow` | styles.css | Мёртвые — секция «statement» отсутствует в HTML. |
| `.topline` | styles.css | Мёртвый — элемент удалён из HTML ещё в v26. |

### 2.3 Классы CSS, нужные редакционному HTML, есть в CSS

`.skip-link`, `.header`, `.wrap`, `.brand`, `.descriptor`, `.nav`, `.menu`, `.cta`, `.hero`, `.kicker`, `.eyebrow`, `.button`, `.text-link`, `.hero-visual`, `.hero-proof`, `.intro-band`, `.section`, `.section-head`, `.portfolio`, `.case-study`, `.case-visual`, `.case-copy`, `.case-tags`, `.case-caveat`, `.case-detail`, `.case-intro`, `.concept-note`, `.study-strip-note`, `.beauty-slide-grid`, `.beauty-slide`, `.beauty-slide--*`, `.audio-slide-grid`, `.audio-slide--*`, `.beauty-study-strip`, `.beauty-study-card`, `.services`, `.service-grid`, `.service`, `.pricing`, `.price-grid`, `.price-grid-six`, `.price-card`, `.price-card-motion`, `.price-cta`, `.extras`, `.pricing-note`, `.scope`, `.scope-grid`, `.scope-card`, `.scope-note`, `.process-grid`, `.step`, `.trust`, `.trust-grid`, `.trust-list`, `.trust-item`, `.faq`, `.faq-grid`, `.faq-list`, `.contact`, `.contact-grid`, `.contact-copy`, `.contact-telegram`, `.form`, `.footer` — **все присутствуют**.

### 2.4 Классы CSS, нужные index_v39.html, отсутствующие в редакционном HTML

| Класс | Нужен? |
|---|---|
| `.price-card-motion` | Да — в редакционном HTML есть `<article class="price-card price-card-motion">` |
| `.price-grid-six` | Да — в редакционном HTML есть `<div class="price-grid price-grid-six">` |
| `.concept-note` | Да — в редакционном HTML есть `<p class="concept-note">` |
| `.study-strip-note` | Да — в редакционном HTML есть `<p class="study-strip-note">` |

**Вывод**: CSS написан именно под редакционный билд. index_v39 несовместим с ним (6 направлений вместо 7, другие классы форм, нет `.price-card-motion`, нет `.price-grid-six`).

### 2.5 JS: id/классы, по которым ходит JS

| Таргет в JS | Есть в HTML | Статус |
|---|---|---|
| `.menu` (querySelector) | да | ок |
| `#mobile-nav` (getElementById) | да | ок |
| `#brief-form` | да | ок |
| `form.reportValidity()` | да | ок |
| `formData.get('name')` | поле `name="name"` — да | ок |
| `formData.get('service')` | поле `name="service"` — да | ок |
| `formData.get('brief')` | поле `name="brief"` — да | ок |

### 2.6 Строка статуса «✓ Заявка подготовлена!»

В **index_v39.html**: элемент с id `form-success` и текстом «✓ Заявка подготовлена!» — **обработчик в main.js отсутствует** (JS не знает об этом id). Строка видна всегда через `style=""` или CSS — **баг C-01**.  
В **index.html (редакционный)**: нет `form-success`, нет видимой строки статуса — **чисто**.

### 2.7 Повторный клик по кнопке формы

В редакционном JS нет блокировки двойной отправки: кнопка не отключается до открытия Telegram. Пользователь может нажать несколько раз — **баг T-01** (P0).

---

## 3. CSS: технические числа

| Метрика | Факт |
|---|---|
| Размер файла | 72 717 байт |
| Значений `font-size: Npx` всего | 269 |
| `font-size < 12px` | **125** значений — 5.5, 6, 7, 8, 9, 10, 11px |
| `font-size < 10px` | **60** значений — 5.5, 6, 7, 8, 9px |
| Минимальный `font-size` | **5.5px** (`.board-index` в `@media(max-width:420px)`) |
| `@media` правил | 35 |
| `transition:` деклараций | 8 |
| `!important` | 7 (все в `prefers-reduced-motion` блоках — `transition-duration:.01ms!important; animation-duration:.01ms!important; animation-iteration-count:1!important`) |
| `@font-face` | **0** — шрифты внешние (Google Fonts) |
| `scroll-margin-top` | **1** (только `#top{scroll-margin-top:0}`) |
| Якорей в HTML | ~10 (`#main-content`, `#work`, `#services`, `#pricing`, `#process`, `#contact`, `#top`, `#section-title-1..8`) |
| `prefers-reduced-motion` блоков | 4 (v19-line 32, v23-line 32+183, v27-line 32, v28-line 32) — все покрывают `*{transition/animation}` полностью ✓ |

**Примечание по `!important`**: все 7 — в `@media(prefers-reduced-motion:reduce)` на сбросе `transition-duration` и `animation-duration`. Это допустимое применение; они нужны для перебивки каскада. Оставить, но задокументировать.

---

## 4. Локальные ресурсы

| Ссылка в HTML | Файл существует |
|---|---|
| `assets/favicon.svg` | ✓ |
| `assets/css/styles.css` | ✓ |
| `assets/js/main.js` | ✓ |
| `assets/images/concept-serum.webp` | ✓ |
| `assets/images/concept-audio.webp` | ✓ |
| `assets/images/concept-backpack.webp` | ✓ |
| `assets/images/portfolio-1.jpg` | **отсутствует** — **T-02 P0** |
| `assets/images/portfolio-2.jpg` | **отсутствует** — **T-02 P0** |
| `assets/images/portfolio-3.jpg` | **отсутствует** — **T-02 P0** |
| `assets/images/portfolio-4.jpg` | **отсутствует** — **T-02 P0** |

**index.html (редакционный) не содержит portfolio-1..4.jpg** — эти изображения есть только в index_v39.html. Редакционный билд использует только 3 концепции (serum, audio, backpack) → файлы чисты.  

**Ссылки на внешние ресурсы**: `fonts.googleapis.com`, `fonts.gstatic.com` — нарушают требование self-hosted шрифтов (**C-02 P0**).

---

## 5. SEO и мета

| Пункт | Факт | Норма | Статус |
|---|---|---|---|
| `<title>` | 43 символа | ≤ 60 | ✓ |
| `<meta description>` | 171 символ | 150–160 | ⚠ Чуть длинная (T-03 P1) |
| `<link rel="canonical">` | **отсутствует** | обязателен | **T-04 P0** |
| JSON-LD | **отсутствует** | требуется | **T-05 P0** |
| `og:image` | **отсутствует** | требуется | **T-06 P0** |
| `lang="ru"` | ✓ | — | ✓ |
| `favicon.svg` | ✓ | — | ✓ |
| `apple-touch-icon` | **отсутствует** | P1 | T-07 P1 |
| `robots.txt` | **отсутствует** | P0 | T-08 P0 |
| `sitemap.xml` | **отсутствует** | P0 | T-09 P0 |

---

## 6. Форма — чеклист по ТЗ

| Требование | Редакционный HTML | Статус |
|---|---|---|
| `<label for>` | ✓ (label содержит input) | ✓ |
| `aria-live="polite"` для ошибок | **отсутствует** | A-01 P0 |
| Счётчик символов | **отсутствует** | A-02 P0 |
| Лимит 3000 символов | `maxlength="1500"` (занижен) | T-10 P0 |
| Блокировка двойной отправки | **отсутствует** | T-01 P0 |
| Фолбэк «Скопировать текст» | **отсутствует** | T-11 P0 |
| Honeypot | **отсутствует** | T-12 P0 |
| `encodeURIComponent` | ✓ | ✓ |
| `rel="noopener"` | ✓ (`opener=null`) | ✓ |
| Инструкция «проверьте и отправьте» | ✓ (в `<small>`) | ✓ |
| «не прикладывайте конфиденциальные данные» | ✓ | ✓ |
| Нет localStorage/sessionStorage | ✓ | ✓ |
| Нет скрытых полей / отправки на сторонние хосты | ✓ | ✓ |
