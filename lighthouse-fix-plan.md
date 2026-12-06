# Lighthouse Report — Анализ и план исправлений

**URL:** `https://googleads.test/`  
**Lighthouse:** v13.5.0  
**Дата:** 23.11.2026

---

## Текущие оценки

| Категория | Оценка | Статус |
|-----------|--------|--------|
| Performance | **71 %** | 🟠 Требует работы |
| Accessibility | **93 %** | 🟡 Почти отлично |
| Best Practices | **96 %** | 🟢 Хорошо |
| SEO | **100 %** | 🟢 Идеально |

---

## Метрики производительности

| Метрика | Значение | Оценка | Порог |
|---------|----------|--------|-------|
| FCP (First Contentful Paint) | 1.3 s | 67 % | < 1.0 s — зелёная зона |
| LCP (Largest Contentful Paint) | 1.6 s | 77 % | < 1.2 s — зелёная зона |
| Speed Index | 2.2 s | 55 % | < 1.3 s — зелёная зона |
| TBT (Total Blocking Time) | 360 ms | 48 % | < 150 ms — зелёная зона |
| CLS (Cumulative Layout Shift) | 0.001 | 100 % | ✅ Отлично |
| TTI (Time to Interactive) | 2.0 s | 95 % | ✅ Хорошо |
| Max Potential FID | 850 ms | 0 % | < 130 ms — зелёная зона |

> [!IMPORTANT]
> **TBT 360 ms** и **Max FID 850 ms** — главные проблемы. Обе вызваны одной причиной: тяжёлый JS на главном потоке (2.5 s общего времени, из них 812 ms — выполнение скриптов, 693 ms — парсинг/компиляция).

---

## LCP — корневая причина

LCP-элемент: `<video class="hero-media-img">` (селектор: `div.hero-media-frame > video.hero-media-img`)

Lighthouse рекомендует:
- ❌ `fetchpriority="high"` **не установлен** на LCP-ресурсе
- ✅ Ресурс обнаруживается в исходном HTML
- ✅ `loading="lazy"` не используется

---

## Проблемы и план исправлений

### 🔴 P0 — Критические (наибольший эффект на оценку)

#### 1. Видео construktiv.mp4 — гигантский payload
**Проблема:** Видеофайл `https://construktiv.de/wp-content/uploads/construktiv.mp4` весит **5.77 MB** — это 86 % от общего сетевого трафика (6,638 KiB).

**Файл:** [index.html](file:///c:/laragon/www/googleads/index.html) — элемент `<video>` в hero-секции.

**Действия:**
- [ ] Перекодировать видео в VP9/AV1 WebM (ожидаемое сжатие: 50-70%)
- [ ] Добавить `<source type="video/webm">` первым, `<source type="video/mp4">` как fallback
- [ ] Добавить `preload="metadata"` вместо `preload="auto"` (если есть)
- [ ] Добавить `fetchpriority="high"` на `<video>`, т.к. это LCP-элемент
- [ ] Рассмотреть poster-изображение + отложенную загрузку видео (intersection observer)

**Ожидаемый эффект:** LCP ↓, Speed Index ↓, Total Byte Weight ↓

---

#### 2. Main-thread work / JS execution — TBT и Max FID
**Проблема:** 2.5 s работы на главном потоке. Script evaluation: 812 ms, parse/compile: 693 ms. TBT 360 ms, Max FID 850 ms.

**Разбивка main-thread:**
| Категория | Время |
|-----------|-------|
| Other | 829 ms |
| Script evaluation | 812 ms |
| Script parse/compile | 693 ms |
| Style/Layout | 116 ms |
| GC | 37 ms |
| Paint/Composite | 30 ms |
| Parse HTML | 14 ms |

> [!NOTE]
> Основная часть JS-нагрузки идёт от **расширений Chrome** (Phantom wallet — 338 KB, EVMask — 253 KB, Solana — 250 KB, Webcam — 709 KB, Bubble — 808 KB). Эти расширения не относятся к сайту, но Lighthouse считает их при локальном тесте. При тесте на реальных пользователях (CrUX) или в incognito-режиме эти цифры исчезнут.

**Файл:** [js/main.js](file:///c:/laragon/www/googleads/js/main.js) — собственный JS сайта (wasted: 5.8 KB).

**Действия:**
- [ ] Перезапустить Lighthouse в **incognito-режиме** (без расширений) для чистого замера
- [ ] Минифицировать `main.js` (экономия ~6 KB)
- [ ] Добавить `defer` на `<script>` тег для `main.js` (если нет)
- [ ] Оценить code-splitting: отложить инициализацию heavy-компонентов (parallax, horizontal scroll) через `requestIdleCallback` или intersection observer

**Ожидаемый эффект:** TBT ↓↓, Max FID ↓↓, TTI ↓

---

#### 3. Изображения — неоптимальный формат и размер
**Проблема:** Потенциальная экономия **501 KiB** при оптимизации доставки изображений.

**Затронутые файлы:**
| URL | Экономия |
|-----|----------|
| unsplash…w=1200&q=80 | 236 KB |
| unsplash…w=1000&q=80 | 170 KB |
| unsplash…team…w=1000 | 33 KB |
| unsplash…business…w=1000 | 30 KB |
| unsplash…interior…w=1000 | 23 KB |

**Действия:**
- [ ] Конвертировать все изображения в WebP/AVIF
- [ ] Использовать `<picture>` с `<source type="image/avif">` и `<source type="image/webp">`
- [ ] Добавить `srcset` + `sizes` для responsive images
- [ ] Для offscreen-изображений добавить `loading="lazy"` и `decoding="async"`
- [ ] Уменьшить `q=80` до `q=65-70` при использовании WebP

**Ожидаемый эффект:** Speed Index ↓, LCP ↓ (если изображение = LCP), Total Byte Weight ↓

---

### 🟡 P1 — Средний приоритет (Accessibility)

#### 4. Контрастность цветов — 5 элементов
**Проблема:** 5 элементов не проходят WCAG AA по контрасту.

| Элемент | Селектор | Текущий контраст | Требуется |
|---------|----------|-----------------|-----------|
| `.statement-logo-label` | `div.client-statement-logo > span` | 3.53:1 (#0266d6 на #0b0f17) | ≥ 4.5:1 |
| `.client-statement-text` | `section#cases > div > p` | 1.23:1 (#1e2432 на #0b0f17) | ≥ 3:1 (large) |
| `.congstar-text` | `div.brand-congstar-wrap > span` | 1.08:1 (#010102 на #0b0f17) | ≥ 4.5:1 |
| `.project-title` | `article.project-slide-card > h3` | 1.04:1 (#f8fafc на #ffffff) | ≥ 3:1 (large) |
| `.project-excerpt` | `article.project-slide-card > p` | 2.56:1 (#94a3b8 на #ffffff) | ≥ 4.5:1 |

> [!WARNING]
> Часть этих проблем (`.statement-logo-label`, `.client-statement-text`, `.congstar-text`) возникла из-за частично внедрённой тёмной темы — фон стал `#0b0f17`, а цвета текста остались от светлой. Это будет устранено при завершении dark-theme рефакторинга (шаг 3 текущего плана).

**Файл:** [css/style.css](file:///c:/laragon/www/googleads/css/style.css)

**Действия:**
- [ ] Завершить рефакторинг тёмной темы — перевести все цвета на CSS-переменные с тёмным вариантом
- [ ] `.project-title` (#f8fafc на #ffffff) — проблема в **светлой** теме: цвет текста слишком близок к белому фону → заменить на `#1e293b`
- [ ] `.project-excerpt` (#94a3b8 на #ffffff) — проблема в **светлой** теме: заменить на `#475569` (контраст 7.1:1)
- [ ] Верифицировать все пары через contrast-check после исправлений

**Ожидаемый эффект:** Accessibility → 95-100 %

---

#### 5. Touch targets — кнопки-точки слайдера
**Проблема:** 4 кнопки `<button class="dot-btn">` имеют размер **10×10 px** (минимум: 24×24 px).

**Селектор:** `div#slider-dots > button.dot-btn`

**Файл:** [css/style.css](file:///c:/laragon/www/googleads/css/style.css) — стили `.dot-btn`

**Действия:**
- [ ] Увеличить `min-width` и `min-height` `.dot-btn` до 24px (или оставить визуально 10 px с padding до 24 px)
- [ ] Добавить `gap: 8px` между точками для spacing
- [ ] Альтернатива: сохранить визуальный размер 10 px, но увеличить кликабельную зону через `padding` или `::after` pseudo-element

**Ожидаемый эффект:** Accessibility ↑

---

#### 6. Label-content-name mismatch — логотип
**Проблема:** `<a class="brand-logo" aria-label="На главную">` содержит видимый текст, который не совпадает с `aria-label`.

**Селектор:** `header.site-header > div.header-inner > a.brand-logo`

**Файл:** [index.html](file:///c:/laragon/www/googleads/index.html)

**Действия:**
- [ ] Обновить `aria-label` чтобы включал видимый текст логотипа (например, `aria-label="JEADS — На главную"`)
- [ ] Или убрать `aria-label` и использовать видимый текст как accessible name

**Ожидаемый эффект:** Accessibility ↑

---

### 🟢 P2 — Низкий приоритет (оптимизации)

#### 7. Минификация CSS
**Проблема:** `style.css` можно сжать на ~16 KB.

**Действия:**
- [ ] Настроить build-step с минификацией (cssnano, lightningcss, или ручной minify)
- [ ] В production использовать `.min.css`

---

#### 8. Минификация JS
**Проблема:** `main.js` можно сжать на ~6 KB (свой код). Остальные 244 KB — расширения.

**Действия:**
- [ ] Минифицировать `main.js` (terser, esbuild, или ручной minify)
- [ ] Добавить `defer` атрибут на `<script>` тег

---

#### 9. Unused CSS — 259 KiB
**Проблема:** 259 KB неиспользованного CSS. Основная часть (~235 KB) приходится на расширения Chrome, а 29 KB — из `style.css`.

**Действия:**
- [ ] Аудит `style.css` на мёртвый код (страницы `portfolio.html`, `case-study.html` могут использовать стили, которых нет на главной)
- [ ] Использовать PurgeCSS / uncss при сборке для production
- [ ] Вынести стили case-study и portfolio в отдельные файлы (code-splitting)

---

#### 10. Кэширование статики
**Проблема:** `style.css` (62 KB) и `main.js` (18 KB) отдаются без Cache-Control заголовков.

**Действия:**
- [ ] Настроить `.htaccess` или конфигурацию сервера: `Cache-Control: public, max-age=31536000, immutable` для CSS/JS с версионированием через query-string (`style.css?v=1.2`)
- [ ] Альтернатива: filename-based versioning (`style.abc123.css`)

---

#### 11. Console error — 404
**Проблема:** Один сетевой ресурс отвечает 404.

**Действия:**
- [ ] Определить ресурс (Lighthouse не указал URL) — открыть DevTools → Network, отфильтровать по 4xx
- [ ] Исправить ссылку или удалить запрос

---

#### 12. Document latency — 38 KB
**Проблема:** Потенциальная экономия 38 KB на HTML-документе.

**Действия:**
- [ ] Включить gzip/brotli сжатие на сервере для HTML
- [ ] Минифицировать HTML (удалить комментарии, лишние пробелы)

---

#### 13. BF-Cache
**Проблема:** Страница не поддерживает bfcache. Причина: «Pending browser support» — не зависит от кода.

**Действия:**
- [ ] Мониторить: проблема уйдёт с обновлением браузера. Нет действий на стороне кода.

---

## Приоритизированная последовательность

```mermaid
flowchart LR
    P0a["P0: Видео → WebM + poster"] --> P0b["P0: fetchpriority на LCP"]
    P0b --> P0c["P0: Retest incognito"]
    P0c --> P1a["P1: Завершить dark theme"]
    P1a --> P1b["P1: Контрасты light theme"]
    P1b --> P1c["P1: Touch targets"]
    P1c --> P1d["P1: aria-label logo"]
    P1d --> P2a["P2: Minify CSS/JS"]
    P2a --> P2b["P2: Cache headers"]
    P2b --> P2c["P2: Fix 404"]
```

## Ожидаемый результат после исправлений

| Категория | Текущая | Прогноз |
|-----------|---------|---------|
| Performance | 71 % | **85-92 %** (после видео + incognito retest) |
| Accessibility | 93 % | **98-100 %** (после контрастов + touch targets) |
| Best Practices | 96 % | **100 %** (после 404) |
| SEO | 100 % | **100 %** |

> [!TIP]
> Самый быстрый выигрыш: перезапустить Lighthouse в **incognito-режиме**. Расширения Chrome добавляют ~2 MB неиспользуемого JS и ~700 ms на main-thread. Без них TBT и Max FID резко упадут, Performance поднимется до 80+ % без изменений кода.
