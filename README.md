# Nothing — лабораторна робота №10

Варіант 2 — BEM + ITCSS.

- [Макет Figma](https://www.figma.com/design/I0AunI6kKtyvOdilCJ8Dts/BOSE-New-Version--Copy-?node-id=6802-139)
- [Демо GitHub Pages](https://petrowwwy-dev.github.io/landing-nothing/)

## Запуск

Node.js 22 LTS.

```sh
npm install
npm run dev
npm run build
npm run preview
npm run lint
npm run format
npm run images
```

## Архітектура стилів

ITCSS: 1-settings (дизайн-токени), 2-tools (функції та міксини), 3-generic (reset), 4-elements (базові теги), 5-objects (контейнер та сітка), 6-components (BEM-блоки), 7-utilities (допоміжні стилі). Порядок підключення в main.scss відповідає зростанню специфічності.

Префікси: o- для об'єктів, c- для компонентів, u- для утиліт. BEM-елементи позначено __element, модифікатори — --modifier. Один блок — один SCSS-partial.

BEM-блоки: c-header, c-logo, c-menu, c-hero, c-products, c-product, c-categories, c-category, c-button, c-about, c-contact, c-form, c-section-title. Pug використовує layout, include, mixins, масиви об'єктів і each.

## Модульна сітка

| Ширина | Колонки | Ширина колонки | Gutter | Поля  | Контент |
| ------ | ------- | -------------- | ------ | ----- | ------- |
| 320px  | 2       | 130px          | 20px   | 20px  | 280px   |
| 744px  | 6       | 80px           | 24px   | 72px  | 600px   |
| 1260px | 12      | 63px           | 24px   | 120px | 1020px  |

Mobile first, міксин mq(), об'єкт o-grid, розміщення елементів через grid-column. Flexbox у шапці. Меню через :target, форма з HTML-валідацією, без власного JavaScript.

## Збирання та ресурси

Vite, Pug, SCSS, PostCSS, Autoprefixer, Browserslist, Prettier, Stylelint, Husky та lint-staged. Sharp генерує AVIF, WebP і JPEG різних ширин; picture, srcset, sizes, lazy loading і fetchpriority. Оригінальний SVG-логотип Figma має растрову заливку; SVG-спрайт іконок використовує currentColor. Шрифти Space Grotesk та Space Mono, font-display: swap.

## Перевірки

- [Збірка та публікація](https://github.com/petrowwwy-dev/landing-nothing/actions/workflows/deploy.yml).
- [Перевірки якості](https://github.com/petrowwwy-dev/landing-nothing/actions/workflows/quality.yml).
- [Браузерний аудит](https://github.com/petrowwwy-dev/landing-nothing/actions/runs/46990909043) і [детальні вимірювання](docs/verification/browser.json): без горизонтального скролу та зламаних зображень на 7 ширинах, меню відкривається і закривається.

| Ширина | Максимальне відхилення контрольних метрик |
| ------ | ----------------------------------------- |
| 320px  | 1,64px                                    |
| 744px  | 2,00px                                    |
| 1260px | 1,09px                                    |

Скриншоти сайту: [320px](docs/verification/site-320.png), [744px](docs/verification/site-744.png), [1260px](docs/verification/site-1260.png). Це не накладання PerfectPixel; підготовлені окремо накладання ще потрібно додати до репозиторію.

W3C Validator: **0 помилок, 0 попереджень**. [Скриншот](docs/verification/w3c-result.png), [звіт](docs/verification/w3c.json).

[Останній Lighthouse](https://github.com/petrowwwy-dev/landing-nothing/actions/runs/46992844251):

| Режим   | Performance | Accessibility | Best Practices | SEO |
| ------- | ----------- | ------------- | -------------- | --- |
| Mobile  | 86          | 100           | 100            | 100 |
| Desktop | 100         | 100           | 100            | 100 |

Lighthouse не є підтвердженням оцінок PageSpeed Insights. [PageSpeed Insights](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fpetrowwwy-dev.github.io%2Flanding-nothing%2F) повернув обмеження запитів HTTP 429; [звіт](docs/verification/online-summary.json). Скриншоти Mobile та Desktop PSI ще потрібно додати.
