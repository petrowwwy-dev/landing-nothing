# Nothing — лабораторна робота №10

Варіант 2 — BEM + ITCSS.

- [Макет Figma](https://www.figma.com/design/I0AunI6kKtyvOdilCJ8Dts/BOSE-New-Version--Copy-?node-id=6802-139)
- [Демо](https://petrowwwy-dev.github.io/landing-nothing/)

## Запуск

Node.js 22 LTS.

```sh
npm install
npm ci
npm run dev
npm run build
npm run preview
npm run images
npm run lint
npm run format
```

## Архітектура стилів

ITCSS: 1-settings (токени), 2-tools (міксини), 3-generic (reset), 4-elements (базові теги), 5-objects (контейнер та модульна сітка), 6-components (БЕМ-блоки), 7-utilities (доступність). Порядок підключення задано в main.scss.

Блоки: c-header, c-logo, c-menu, c-hero, c-products, c-product, c-categories, c-category, c-button, c-about, c-contact, c-form, c-section-title. Pug використовує layout, include, mixins, each і масиви об'єктів.

## Сітка

| Ширина макета | Поля | Контент | Gutter |
| ------------- | ---- | ------- | ------ |
| 320           | 20   | 280     | 20     |
| 744           | 72   | 600     | 24     |
| 1260          | 120  | 1020    | 24     |

Префікси o- (об'єкти), c- (компоненти), u- (утиліти); BEM-елементи __element, модифікатори --modifier. Каскад від загальних правил до конкретних. Mobile first; перевикористовуваний об'єкт o-grid з 2 / 6 / 12 колонками; CSS Grid для карток, категорій, About us та контактів; Flexbox для шапки. Меню через :target, форма з HTML-валідацією, без власного JavaScript.

## Ресурси та перевірки

Оригінальні ресурси імпортовано з Figma. Sharp генерує AVIF, WebP та JPEG; picture, srcset, sizes, lazy loading, fetchpriority.

Для швидкості рендерингу та доступності: оптимізований SVG-логотип на основі оригінального експорту, додаткові ширини AVIF/WebP/JPEG, пряме завантаження потрібних WOFF2, контраст підписів контактів посилено до WCAG AA. Оригінальний логотип експортовано з Figma у SVG (у вихідному макеті він містить растрову заливку); іконки оптимізовано SVGO та об'єднано у sprite з currentColor.

[Підтверджена попередня збірка та публікація](https://github.com/petrowwwy-dev/landing-nothing/actions/runs/46987456379). [Перевірки коду](https://github.com/petrowwwy-dev/landing-nothing/actions/workflows/quality.yml). [Автоматичний аудит](https://github.com/petrowwwy-dev/landing-nothing/actions/workflows/audit.yml) формує скриншоти сайту, вимірювання геометрії, відповіді W3C та PageSpeed у артефакті verification-evidence. Координати контрольних блоків перевірено після виправлень: 320 px — максимум 1,64 px; 744 px — 2 px; 1260 px — 1,09 px. [Фактичний звіт та скриншот W3C](https://github.com/petrowwwy-dev/landing-nothing/actions/runs/46990666656). W3C: 0 помилок, 0 попереджень. PSI API повернув HTTP 429 (ліміт запитів), тому оцінки PSI не підтверджені. [Запустити PageSpeed Insights](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fpetrowwwy-dev.github.io%2Flanding-nothing%2F). Власні накладання підготовлено з отриманих зменшених скриншотів Figma; для додавання PNG у репозиторій потрібне завантаження файлів.

<!-- audit-start -->

## Фактичні результати перевірок

Дата: 2026-12-02.

Джерело: [запуск GitHub Actions](https://github.com/petrowwwy-dev/landing-nothing/actions/runs/46990909043).

### Браузерний аудит

| Ширина | Скрол | Зламані зображення | Меню | Максимальне відхилення виміряних метрик |
| ------ | ----- | ------------------ | ---- | --------------------------------------- |
| 320    | Немає | 0                  | OK   | 1.64 px                                 |
| 375    | Немає | 0                  | OK   | —                                       |
| 744    | Немає | 0                  | OK   | 2.00 px                                 |
| 900    | Немає | 0                  | OK   | —                                       |
| 1024   | Немає | 0                  | OK   | —                                       |
| 1260   | Немає | 0                  | OK   | 1.09 px                                 |
| 1920   | Немає | 0                  | OK   | —                                       |

[Детальні вимірювання](docs/verification/browser.json). Це порівняння координат, а не накладання зображень PerfectPixel.

[Скриншот сайту 320 px](docs/verification/site-320.png)
[Скриншот сайту 744 px](docs/verification/site-744.png)
[Скриншот сайту 1260 px](docs/verification/site-1260.png)

### W3C Validator і PageSpeed Insights

W3C: 0 помилок, 0 інформаційних повідомлень..

| Режим  | Performance | Accessibility | Best Practices | SEO |
| ------ | ----------- | ------------- | -------------- | --- |
| mobile | —           | —             | —              | —   |

| desktop | — | — | — | — |

[Відповіді сервісів](docs/verification/online-summary.json).
[Знімок сторінки w3c-result](docs/verification/w3c-result.png)

### Pixel Perfect

Накладання повних еталонних фреймів Figma не додано: досягнуто ліміту Figma Starter. Скриншоти сайту та координати не є доказом накладання.

<!-- audit-end -->
