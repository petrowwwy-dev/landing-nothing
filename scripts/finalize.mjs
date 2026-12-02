import { access, rename } from 'node:fs/promises';
try {
  await access('dist/index.pug.html');
  await rename('dist/index.pug.html', 'dist/index.html');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  await access('dist/index.html');
}
