import { readFile, access, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
const html = await readFile('dist/index.html', 'utf8');
if (/<script\b/i.test(html))
  throw new Error('Unexpected script in production HTML');
if ((html.match(/<h1\b/g) || []).length !== 1)
  throw new Error('Expected one h1');
const urls = [...html.matchAll(/\b(?:src|srcset|href)="([^"]+)"/g)]
  .flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0]))
  .filter((u) =>
    /^(?:\/landing-nothing\/|\.?\/?images\/|\.?\/?assets\/)/.test(u),
  );
for (const url of urls) {
  const file = path.join(
    'dist',
    url
      .replace(/^\/landing-nothing\//, '')
      .replace(/^\.\//, '')
      .replace(/^\//, '')
      .split('#')[0],
  );
  await access(file);
}
console.log('Verified local asset references:', urls.length);
const css = (await readdir('dist/assets')).filter((n) => n.endsWith('.css'));
for (const file of css)
  console.log(
    'Production CSS bytes:',
    (await stat('dist/assets/' + file)).size,
  );
