const { createRequire } = require('node:module');
const { mkdir, writeFile } = require('node:fs/promises');
const { chromium } = createRequire('/tmp/nothing-audit/package.json')(
  'playwright',
);
const site = 'https://petrowwwy-dev.github.io/landing-nothing/';
const folder = 'docs/verification';
(async () => {
  await mkdir(folder, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox'],
  });
  const report = {};
  for (const [name, url, pattern] of [
    [
      'w3c',
      'https://validator.w3.org/nu/?doc=' + encodeURIComponent(site),
      /Document checking completed|Error:|No errors|Congratulations/i,
    ],
    [
      'psi',
      'https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(site),
      /Performance[\s\S]*Accessibility[\s\S]*Best Practices[\s\S]*SEO/i,
    ],
  ]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    try {
      const response = await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      });
      await page.waitForFunction(
        ({ source, flags }) =>
          new RegExp(source, flags).test(document.body.innerText),
        { source: pattern.source, flags: pattern.flags },
        { timeout: 150000 },
      );
      const body = await page.locator('body').innerText();
      await page.screenshot({
        path: folder + '/' + name + '-result.png',
        fullPage: true,
      });
      report[name] = {
        status: response?.status(),
        url: page.url(),
        text: body.slice(0, 10000),
      };
      if (name === 'psi') {
        const desktop = page.getByRole('tab', { name: /desktop/i });
        if (await desktop.count()) {
          await desktop.first().click();
          await page.waitForTimeout(3000);
          await page.screenshot({
            path: folder + '/psi-desktop-result.png',
            fullPage: true,
          });
        }
      }
    } catch (e) {
      report[name] = { error: String(e), url: page.url() };
    }
    await page.close();
  }
  await browser.close();
  await writeFile(
    folder + '/result-pages.json',
    JSON.stringify(report, null, 2) + '\n',
  );
  console.log('RESULT_PAGES', JSON.stringify(report));
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
