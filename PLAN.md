# PLAN.md — TAVRI v40

> **Исторический документ v40.** Текущая рабочая ветка `tavri-redesign` использует `index.html` с позиционированием Product & Brand Design и CSS-слои v40/v41/v43. Не использовать старые пункты ниже как описание текущего состояния без сверки с кодом. Актуальные проверки находятся в `qa/check.mjs`; браузерная проверка ещё требуется.

Каждая правка имеет ID. Файл → что меняется → как проверяется.

---

## P0 — Обязательные правки (index.html + app.js + CSS)

### HTML

| ID | Правка | Файл | Проверка |
|---|---|---|---|
| P0-01 | Удалить index_v39.html | index_v39.html | Файл не существует |
| P0-02 | Убрать теги Google Fonts (3 строки `<link>`) | index.html | `grep fonts.googleapis` → 0 |
| P0-03 | Добавить `<link rel="canonical" href="https://{{DOMAIN}}/">` <!-- OWNER: OD-05 --> | index.html | canonical присутствует |
| P0-04 | Добавить JSON-LD ProfessionalService + FAQPage | index.html | JSON.parse не бросает; нужные поля есть |
| P0-05 | Добавить `<meta property="og:image">` из concept-serum.webp | index.html | og:image присутствует |
| P0-06 | Добавить scroll-margin-top всем секциям с id (#work, #services, #pricing, #process, #contact, #section-title-*) | index.html / styles.v40.additions.css | 10 якорей покрыты |
| P0-07 | В секции портфолио: переписать `case-intro` сыворотки (убрать «бордовой этикетки», «тёплого металлического акцента») | index.html | grep «бордовой этикетки» → 0, grep «тёплого металла» → 0 |
| P0-08 | Переписать alt слайда 02 сыворотки: убрать «металлической верхней части» | index.html | grep «металлической верхней части» → 0 |
| P0-09 | Переписать структурный лейбл «02 Металлический элемент» → «02 Пипетка» | index.html | grep «Металлический элемент» → 0 |
| P0-10 | Исправить alt рюкзака: убрать «предметной студийной съёмке на светлом фоне» | index.html | grep «студийной съёмке» → 0 |
| P0-11 | Исправить aria-label героя: «Декоративный типографический блок» | index.html | — |
| P0-12 | Исправить «мы» → «я» в секции «Этапы работы» (process) | index.html | grep «Уточняем\|Создаём\|Передаём\|Готовим» → 0 |
| P0-13 | Добавить FAQ-пункт об оплате (нейтральный, без статуса — с <!-- OWNER: OD-01 -->) | index.html | 7 FAQ-пунктов |
| P0-14 | Форма: добавить `aria-live="polite"` контейнер для статуса | index.html | aria-live присутствует |
| P0-15 | Форма: `maxlength="3000"` на textarea | index.html | maxlength=3000 |
| P0-16 | Форма: honeypot-поле (скрытое) | index.html | поле присутствует, скрыто CSS |
| P0-17 | Добавить `<link rel="apple-touch-icon">` из favicon.svg (временно) | index.html | apple-touch-icon присутствует |
| P0-18 | Добавить `<meta name="theme-color">` с каноническим --ink | index.html | theme-color присутствует |
| P0-19 | description: укоротить до 155 символов | index.html | 150–160 символов |
| P0-20 | Явно задать канонические CSS-токены в :root первым слоем | styles.v40.additions.css | переменные соответствуют non-negotiable |
| P0-21 | Добавить `<!-- АНАЛИТИКА: место для подключения счётчика -->` в head <!-- OWNER: OD-12 --> | index.html | комментарий присутствует |

### JS (app.js → новый app.js)

| ID | Правка | Проверка |
|---|---|---|
| P0-22 | Блокировка двойной отправки: `button.disabled=true` на время window.open | кнопка заблокирована до сброса |
| P0-23 | Счётчик символов textarea: live-обновление `N / 3000` | счётчик присутствует |
| P0-24 | Фолбэк: если `window.open` вернул null — показать «Скопировать текст заявки» с `navigator.clipboard` | кнопка копирования появляется |
| P0-25 | Honeypot-проверка: если поле заполнено — не отправлять, не показывать ошибку | — |
| P0-26 | Статус формы через aria-live контейнер (не через отдельный hidden div) | — |
| P0-27 | После успешного открытия — сбрасывать форму через 4с, разблокировать кнопку | — |

### CSS (styles.patch.md + styles.v40.additions.css)

| ID | Правка | Файл | Проверка |
|---|---|---|---|
| P0-28 | Поднять все font-size < 10px до 10px (кроме мёртвых — удалить) | styles.patch.md | min font-size ≥ 10px |
| P0-29 | Удалить мёртвые правила: `.topline`, `.hero-art`, `.work-grid`, `.work-card`, `.board-tile`, `.board-index`, `.board-motif`, etc. | styles.patch.md | классы не присутствуют |
| P0-30 | `.menu` button: width/height → 44px | styles.v40.additions.css | ≥ 44×44px |
| P0-31 | `.price-cta`: min-height → 44px | styles.v40.additions.css | ≥ 44px |
| P0-32 | scroll-margin-top: 90px для всех id-якорей секций | styles.v40.additions.css | scroll-margin-top покрывает 10 якорей |
| P0-33 | prefers-reduced-motion: проверить что все 4 блока покрывают все 8 transition — ок, но добавить явный сброс для новых компонентов | styles.v40.additions.css | — |

---

## P1 — После P0 (C1–C5)

| ID | Правка | Файл |
|---|---|---|
| P1-01 | Секция «Что вы получите»: состав архива, форматы, текстовая схема (C1) | index.html |
| P1-02 | Компонент `<template id="real-case-template">` с 6 полями (C2) | index.html |
| P1-03 | Якорь «Чаще всего берут» на featured price-card (C3) | index.html |
| P1-04 | Блок «Проверьте до заказа»: площадка, фото, тексты, дедлайн (C4) | index.html |
| P1-05 | 404.html | 404.html |
| P1-06 | Проверить skip-link на 375px | — |
| P1-07 | Комментарий-плейсхолдер аналитики (уже в P0-21) | — |

---

## P2 — Только список (D)

Идеи для владельца, без кода:
- Лид-магнит: чеклист «5 вещей, которые убивают продажи на WB» → PDF в обмен на контакт (требует ПДн-политики)
- Экспресс-пакет: 1 слайд за 24 ч, от 2 000 ₽
- Пакет «3 товара»: скидка при заказе серии
- Подписка на обновления карточек
- Telegram-канал как витрина с примерами работ
- Реальные кейсы и отзывы после получения разрешений

---

## Итоговые файлы для создания

```
index.html          — v40 (редакционный, переработанный)
app.js              — новый (IIFE, все P0-требования)
styles.patch.md     — таблица патчей к styles.css
styles.v40.additions.css — новый слой для v40
privacy.html        — шаблон с {{ПЛЕЙСХОЛДЕРАМИ}}
404.html            — P1
robots.txt          — P0
sitemap.xml         — P0
COPY.md             — аудит всех утверждений
qa/check.py         — автопроверка
CHANGELOG.md        — все изменения
QA_REPORT.md        — финальный отчёт
```
