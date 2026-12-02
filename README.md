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

Оригінальний логотип експортовано з Figma у SVG (у вихідному макеті він містить растрову заливку); іконки оптимізовано SVGO та об'єднано у sprite з currentColor.

[Підтверджена попередня збірка та публікація](https://github.com/petrowwwy-dev/landing-nothing/actions/runs/46987456379). [Перевірки коду](https://github.com/petrowwwy-dev/landing-nothing/actions/workflows/quality.yml). [Автоматичний аудит](https://github.com/petrowwwy-dev/landing-nothing/actions/workflows/audit.yml) формує скриншоти сайту, вимірювання геометрії, відповіді W3C та PageSpeed у артефакті verification-evidence. Це не замінює накладання Figma: повні еталонні скриншоти недоступні через ліміт Figma Starter, тому відповідність до 5px та скриншоти накладання ще не підтверджені. Фінальні оцінки W3C/PSI вказуються лише після отримання реальних результатів.
