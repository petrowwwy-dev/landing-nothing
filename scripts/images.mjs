import sharp from 'sharp';
import { readdir, mkdir, stat, writeFile } from 'node:fs/promises';

const directory = 'public/images';
const output = directory + '/optimized';
await mkdir(output, { recursive: true });
const metadata = {};
const logo = await sharp(directory + '/logo.svg', { density: 144 })
  .png()
  .toBuffer();
await writeFile(
  output + '/logo.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" width="172" height="24" viewBox="0 0 172 24"><image width="172" height="24" href="data:image/png;base64,' +
    logo.toString('base64') +
    '"/></svg>',
);
for (const file of await readdir(directory)) {
  if (!file.endsWith('.png') || file === 'logo.png') continue;
  const name = file.slice(0, -4);
  const input = directory + '/' + file;
  const { width, height } = await sharp(input).metadata();
  const widths = [
    ...new Set([320, 480, 640, 960, 1280, width].filter((w) => w <= width)),
  ];
  const sizes = {};
  for (const w of widths) {
    for (const format of ['avif', 'webp', 'jpeg']) {
      const target = output + '/' + name + '-' + w + '.' + format;
      await sharp(input)
        .resize({ width: w, withoutEnlargement: true })
        .flatten({ background: '#e5e6e8' })
        .toFormat(
          format,
          format === 'avif' ? { quality: name === 'about' ? 42 : 50 } : {},
        )
        .toFile(target);
      sizes[w + '-' + format] = (await stat(target)).size;
    }
  }
  metadata[name] = {
    width,
    height,
    widths,
    originalBytes: (await stat(input)).size,
    sizes,
  };
}
await writeFile(
  'src/data/images.pug',
  '- const imageData = ' + JSON.stringify(metadata) + '\n',
);
console.log(JSON.stringify(metadata, null, 2));
