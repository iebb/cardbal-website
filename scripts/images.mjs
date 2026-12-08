// Regenerates the optimized image variants in src/ with local ImageMagick, pngquant, cwebp and avifenc:
// WebP and AVIF copies of every screenshot JPEG, 640px WebP/AVIF card artwork, the app icon sizes and favicon.ico.
// Run `npm run images` after changing a screenshot, card artwork or src/icon.png, and commit the results;
// the Pages build only copies them.
import { readdir, rm, copyFile, stat, mkdtemp } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const assets = path.join(root, 'src/assets');
const shots = path.join(assets, 'screenshots');
const icon = path.join(root, 'src/icon.png');
const work = await mkdtemp(path.join(tmpdir(), 'cardbal-images-'));
const run = (command, args) => execFileSync(command, args, { stdio: ['ignore', 'ignore', 'pipe'] });
const size = async (file) => (await stat(file)).size;

const webp = (source, target, quality) => run('cwebp', ['-quiet', '-m', '6', '-q', String(quality), '-alpha_q', '100', '-metadata', 'none', source, '-o', target]);
const avif = (source, target, quality) => run('avifenc', ['--speed', '4', '-q', String(quality), '--qalpha', '90', '--ignore-exif', '--ignore-xmp', source, target]);
// Writes the smaller of a palette-reduced and a lossless PNG, and leaves an existing target alone
// when neither beats it.
async function png(source, target) {
  const candidates = [path.join(work, 'lossless.png'), path.join(work, 'palette.png')];
  run('magick', [source, '-strip', '-define', 'png:compression-level=9', candidates[0]]);
  try {
    run('pngquant', ['--quality=70-95', '--speed', '1', '--strip', '--force', '--output', candidates[1], source]);
  } catch {
    candidates.pop();
  }
  const sizes = await Promise.all(candidates.map(size));
  const best = candidates[sizes.indexOf(Math.min(...sizes))];
  const current = await size(target).catch(() => Infinity);
  if (Math.min(...sizes) < current) await copyFile(best, target);
}

// Screenshots: each JPEG size (full, -900, -640) also as WebP and AVIF.
for (const name of (await readdir(shots)).filter((file) => file.endsWith('.jpg'))) {
  const source = path.join(shots, name);
  const base = source.slice(0, -4);
  webp(source, `${base}.webp`, 80);
  avif(source, `${base}.avif`, 60);
}

// Card artwork for the collection fan, shown at most 260px wide: 640px WebP and AVIF. The original
// PNG stays as the fallback for browsers without either format.
for (const name of ['icoca', 'pasmo', 'suica', 'tmoney']) {
  const resized = path.join(work, `${name}.png`);
  run('magick', [path.join(assets, `${name}.png`), '-filter', 'Lanczos', '-resize', '640x', '-strip', resized]);
  webp(resized, path.join(assets, `${name}-640.webp`), 85);
  avif(resized, path.join(assets, `${name}-640.avif`), 65);
}

// App icon sizes from src/icon.png (512px): header/footer, apple-touch-icon, web manifest and favicons.
for (const [file, px] of [['favicon-32.png', 32], ['icon-96.png', 96], ['icon-180.png', 180], ['icon-192.png', 192]]) {
  const resized = path.join(work, file);
  run('magick', [icon, '-filter', 'Lanczos', '-resize', `${px}x${px}`, '-strip', resized]);
  await png(resized, path.join(assets, file));
}
const ico = path.join(work, 'favicon.ico');
run('magick', [icon, '-define', 'icon:auto-resize=48,32,16', ico]);
await copyFile(ico, path.join(root, 'src/favicon.ico'));

await rm(work, { recursive: true, force: true });
console.log(`Optimized images in src/assets (favicon.ico ${await size(path.join(root, 'src/favicon.ico'))} bytes).`);
