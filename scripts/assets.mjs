import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const assets = JSON.parse(await readFile(new URL('./figma-assets.json', import.meta.url), 'utf8'));
await mkdir('public/images', { recursive: true });
for (const [name, url] of Object.entries(assets)) {
  const target = 'public/images/' + name;
  try {
    const existing = await readFile(target);
    if (existing.length > 100) continue;
  } catch {}
  execFileSync('curl', ['-fL', '--retry', '2', '--max-time', '60', url, '-o', target], { stdio: 'inherit' });
}
