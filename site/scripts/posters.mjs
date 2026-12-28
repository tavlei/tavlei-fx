// Capture one still per authored style and palette. No review drafts or planned
// cells are included. Run with node --import tsx from the project root.
import { createRequire } from 'node:module';
import { existsSync, globSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { createRunner } from '../../tools/render/src/render.ts';
import { assetsFor } from '../../scripts/fx-assets.mjs';
import { stillName } from '../../scripts/still-name.mjs';
const { PNG } = createRequire(new URL('../../tools/render/package.json', import.meta.url))('pngjs');
const rig = JSON.parse(readFileSync('spec/render-rig.json'));
const bg = [1, 3, 5].map((i) => parseInt(rig.background.slice(i, i + 2), 16));
const root = 'out/catalog-posters';
const photos = globSync('effects/*/*/*.fx.json').sort();
const settings = createHash('sha256').update('320 webgl poster 1');
for (const path of globSync([
  'runtimes/web/src/**/*.ts',
  'tools/render/src/**/*.ts',
  'spec/src/semantics/**/*.ts',
  'spec/render-rig.json',
  'package-lock.json',
]).sort()) {
  // Each poster already includes its own FXIR in the fingerprint.
  const name = path.replaceAll('\\', '/');
  if (!name.includes('/generated/effects.ts') && !name.includes('/generated/by-role/')) settings.update(readFileSync(path));
}
const base = settings.digest('hex'),
  hashes = new Map();
function fingerprint(file, fx) {
  const h = createHash('sha256').update(base).update(readFileSync(file));
  for (const ref of assetsFor(fx)) {
    if (!hashes.has(ref)) hashes.set(ref, createHash('sha256').update(readFileSync(ref)).digest('hex'));
    h.update(hashes.get(ref));
  }
  return h.digest('hex');
}
// Rank the same twelve moments used by the parity rig. Bright, saturated
// regions and directional detail outweigh faint smoke and diffuse spill.
function rank(frame, index) {
  const { data, width } = PNG.sync.read(frame);
  let score = 0,
    pixels = 0;
  for (let i = 0; i < data.length; i += 4) {
    const d = Math.max(Math.abs(data[i] - bg[0]), Math.abs(data[i + 1] - bg[1]), Math.abs(data[i + 2] - bg[2]));
    if (d < 9) continue;
    const chroma = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
    const edge =
      i >= 4 * width ? Math.abs(data[i + 1] - data[i + 1 - 4 * width]) + Math.abs(data[i + 1] - data[i - 3]) : 0;
    score += 0.047 + Math.min(1, d / 159) * (0.62 + chroma / 185) + Math.min(1, edge / 116) * 0.62;
    pixels++;
  }
  return { index, pixels, score: Math.round(score) };
}
const runner = await createRunner();
let failed = 0,
  reused = 0,
  done = 0;
try {
  for (const file of photos) {
    const fx = JSON.parse(readFileSync(file));
    const key = fx.id + '/' + fx.style;
    const fingerprintNow = fingerprint(file, fx);
    for (const element of Object.keys(fx.elements)) {
      const stem = join(root, stillName(key, fx.defaultElement, element));
      const hash = fingerprintNow + ':' + element;
      if (
        existsSync(stem + '.json') &&
        existsSync(stem + '.png') &&
        JSON.parse(readFileSync(stem + '.json')).hash === hash
      ) {
        reused++;
        continue;
      }
      try {
        const { frames } = await runner.run({
          fxPath: file,
          seed: fx.seed,
          element,
          size: [320, 320],
        });
        const pick = frames.map(rank).sort((a, b) => b.score - a.score || a.index - b.index)[0];
        if (!pick.pixels) throw Error('All frames are empty');
        mkdirSync(dirname(stem), { recursive: true });
        writeFileSync(stem + '.png', frames[pick.index]);
        writeFileSync(
          stem + '.json',
          JSON.stringify({ ...pick, slug: key, element, hash }),
        );
        done++;
        if (done % 10 === 0 || done === 1) console.log(new Date().toISOString(), done + reused, file, element);
      } catch (error) {
        console.error(key, element, error.message.slice(0, 280));
        failed++;
      }
    }
  }
} finally {
  await runner.close();
}
console.log({ done, reused, failed });
if (failed) process.exitCode = 1;
