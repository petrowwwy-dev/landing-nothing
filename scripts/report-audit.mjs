import { readFile, writeFile, access, mkdir } from 'node:fs/promises';
const folder = 'docs/verification';
await mkdir(folder, { recursive: true });
async function read(name) {
  try {
    return JSON.parse(await readFile(folder + '/' + name + '.json', 'utf8'));
  } catch {
    return null;
  }
}
const browser = await read('browser');
const online = await read('online-summary');
const resultPages = await read('result-pages');
const parts = [
  '## Фактичні результати перевірок',
  '',
  'Дата: ' + new Date().toISOString().slice(0, 10) + '.',
  '',
  'Джерело: [запуск GitHub Actions](https://github.com/' +
    process.env.GITHUB_REPOSITORY +
    '/actions/runs/' +
    process.env.GITHUB_RUN_ID +
    ').',
  '',
];
if (browser) {
  parts.push(
    '### Браузерний аудит',
    '',
    '| Ширина | Скрол | Зламані зображення | Меню | Максимальне відхилення виміряних метрик |',
    '| --- | --- | --- | --- | --- |',
  );
  for (const v of browser.viewports) {
    const ds = Object.values(v.result)
      .flatMap((r) => r.delta || [])
      .filter((x) => x !== null);
    const max = ds.length
      ? Math.max(...ds.map(Math.abs)).toFixed(2) + ' px'
      : '—';
    parts.push(
      '| ' +
        [
          v.width,
          v.overflow ? 'Є' : 'Немає',
          v.brokenImages.length,
          v.menu && v.closed ? 'OK' : 'Помилка',
          max,
        ].join(' | ') +
        ' |',
    );
  }
  parts.push(
    '',
    '[Детальні вимірювання](docs/verification/browser.json). Це порівняння координат, а не накладання зображень PerfectPixel.',
    '',
  );
  for (const w of [320, 744, 1260]) {
    try {
      await access(folder + '/site-' + w + '.png');
      parts.push(
        '[Скриншот сайту ' + w + ' px](docs/verification/site-' + w + '.png)',
      );
    } catch {}
  }
}
parts.push('', '### W3C Validator і PageSpeed Insights', '');
if (online) {
  const w = online.results.w3c;
  parts.push(
    'W3C: ' +
      (typeof w?.errors === 'number'
        ? w.errors +
          ' помилок, ' +
          (w.warnings ?? '—') +
          ' інформаційних повідомлень.'
        : 'Результат не отримано: ' + (w?.error || 'HTTP ' + w?.status)) +
      '.',
    '',
  );
  parts.push(
    '| Режим | Performance | Accessibility | Best Practices | SEO |',
    '| --- | --- | --- | --- | --- |',
  );
  for (const name of ['mobile', 'desktop']) {
    const r = online.results['psi-' + name];
    const scores = r?.scores || {};
    parts.push(
      '| ' +
        [
          name,
          scores.performance ?? '—',
          scores.accessibility ?? '—',
          scores['best-practices'] ?? '—',
          scores.seo ?? '—',
        ].join(' | ') +
        ' |',
    );
    if (r?.error) parts.push('');
  }
  parts.push(
    '',
    '[Відповіді сервісів](docs/verification/online-summary.json).',
  );
} else {
  parts.push('Публічні результати ще не отримано.');
}
for (const name of ['w3c-result', 'psi-result', 'psi-desktop-result']) {
  try {
    await access(folder + '/' + name + '.png');
    parts.push(
      '[Знімок сторінки ' + name + '](docs/verification/' + name + '.png)',
    );
  } catch {}
}
parts.push(
  '',
  '### Pixel Perfect',
  '',
  'Накладання повних еталонних фреймів Figma не додано: досягнуто ліміту Figma Starter. Скриншоти сайту та координати не є доказом накладання.',
  '',
);
const summary = parts.join('\n');
await writeFile(folder + '/summary.md', summary + '\n');
const readme = await readFile('README.md', 'utf8');
await writeFile(
  'README.md',
  readme.split('<!-- audit-start -->')[0].trimEnd() +
    '\n\n<!-- audit-start -->\n' +
    summary +
    '\n<!-- audit-end -->\n',
);
console.log(summary);
