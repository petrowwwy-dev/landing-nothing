const { createRequire } = require('node:module');
const { mkdir, writeFile } = require('node:fs/promises');
const requireAudit = createRequire('/tmp/nothing-audit/package.json');
const { chromium } = requireAudit('playwright');

const local = process.env.AUDIT_URL || 'http://127.0.0.1:4173/landing-nothing/';
const published = 'https://petrowwwy-dev.github.io/landing-nothing/';
const folder = 'docs/verification';
const references = {
  320: {
    '.c-hero': [0, 0, 320, 568],
    '.c-hero__title': [20, 456, 280, 72],
    '.c-products .c-section-title': [20, 632, 280, 32],
    '.c-product__picture': [20, 712, 280, 280],
    '.c-categories__title': [20, 2309, 280, 96],
    '.c-category__picture': [20, 2453, 130, 130],
    '.c-categories__button': [20, 3086, 280, 56],
    '.c-about__banner': [0, 3238, 320, 200],
    '.c-about__title': [20, 3486, 280, 32],
    '.c-contact .c-section-title': [20, 4069, 280, 32],
    '.c-form__input': [20, 4149, 280, 48],
  },
  744: {
    '.c-hero': [0, 0, 744, 993],
    '.c-hero__title': [72, 832, 392, 96],
    '.c-products .c-section-title': [72, 1113, null, 40],
    '.c-product__picture': [72, 1209, 600, 600],
    '.c-categories__title': [72, 3668, null, 80],
    '.c-category__picture': [72, 3804, 392, 184],
    '.c-categories__button': [72, 4674, 600, 56],
    '.c-about__banner': [0, 4850, 744, 400],
    '.c-about__title': [73, 5306, 287, 40],
    '.c-contact .c-section-title': [74, 5849, null, 40],
    '.c-form__input': [74, 5945, 600, 48],
  },
  1260: {
    '.c-hero': [0, 0, 1260, 720],
    '.c-hero__title': [120, 516, 498, 112],
    '.c-products .c-section-title': [120, 840, null, 48],
    '.c-product__picture': [120, 944, 324, 324],
    '.c-categories__title': [120, 1575, 585, 96],
    '.c-category__picture': [120, 1727, 672, 324],
    '.c-categories__button': [120, 3017, 324, 56],
    '.c-about__banner': [0, 3193, 1260, 460],
    '.c-about__title': [120, 3709, 498, 48],
    '.c-contact .c-section-title': [120, 4098, null, 48],
    '.c-form__input': [120, 4202, 411, 48],
  },
};
(async () => {
  await mkdir(folder, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox'],
  });
  const report = {
    commit: process.env.GITHUB_SHA,
    url: local,
    published,
    viewports: [],
  };
  for (const width of [320, 375, 744, 900, 1024, 1260, 1920]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      deviceScaleFactor: 1,
    });
    const failed = [];
    page.on('requestfailed', (r) => failed.push(r.url()));
    await page.goto(local, { waitUntil: 'networkidle', timeout: 60000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      for (const image of document.images) image.loading = 'eager';
      await Promise.all(
        [...document.images].map((i) => i.decode().catch(() => {})),
      );
    });
    const measurements = await page.evaluate((expected) => {
      const result = {};
      for (const [selector, ref] of Object.entries(expected || {})) {
        const el = document.querySelector(selector);
        if (!el) {
          result[selector] = { missing: true };
          continue;
        }
        const r = el.getBoundingClientRect();
        const actual = [r.x, r.y + scrollY, r.width, r.height].map(
          (v) => Math.round(v * 100) / 100,
        );
        result[selector] = {
          expected: ref,
          actual,
          delta: actual.map((v, i) =>
            ref[i] === null ? null : Math.round((v - ref[i]) * 100) / 100,
          ),
        };
      }
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        pageHeight: document.documentElement.scrollHeight,
        brokenImages: [...document.images]
          .filter((i) => !i.complete || i.naturalWidth === 0)
          .map((i) => i.currentSrc),
        fonts: [...document.fonts]
          .filter((f) => f.status === 'loaded')
          .map((f) => f.family),
        result,
      };
    }, references[width]);
    if (references[width])
      await page.screenshot({
        path: folder + '/site-' + width + '.png',
        fullPage: true,
        animations: 'disabled',
      });
    await page.getByRole('link', { name: 'Open menu' }).focus();
    await page.keyboard.press('Enter');
    const menu = await page.locator('.c-menu').isVisible();
    if (references[width])
      await page.screenshot({
        path: folder + '/menu-' + width + '.png',
        animations: 'disabled',
      });
    await page.getByRole('link', { name: 'Close menu' }).click();
    const closed = !(await page.locator('.c-menu').isVisible());
    report.viewports.push({ width, menu, closed, failed, ...measurements });
    await page.close();
  }
  const page = await browser.newPage({
    viewport: { width: 1260, height: 900 },
  });
  await page.goto(local, { waitUntil: 'networkidle' });
  report.form = await page.locator('form').evaluate((f) => ({
    invalidEmpty: !f.checkValidity(),
    names: [...f.querySelectorAll('input,textarea')].map((x) => x.name),
  }));
  await browser.close();
  await writeFile(
    folder + '/browser.json',
    JSON.stringify(report, null, 2) + '\n',
  );
  const rows = report.viewports.flatMap((v) =>
    Object.entries(v.result).map(([selector, r]) => ({
      width: v.width,
      selector,
      delta: r.delta,
    })),
  );
  console.log('BROWSER_AUDIT', JSON.stringify(report));
  console.log(
    'METRIC_FAILURES',
    JSON.stringify(
      rows.filter(
        (r) => !r.delta || r.delta.some((d) => d !== null && Math.abs(d) > 5),
      ),
    ),
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
