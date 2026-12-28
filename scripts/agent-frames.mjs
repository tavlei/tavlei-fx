// Run with node --import tsx. Render the same 12 deterministic WebGL samples
// used for comparison, then encode the selected moments once at build time.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';
import { createRunner } from '../tools/render/src/render.ts';
import { frameSize, frameSources } from './frame-sources.mjs';
import { measureFrame, selectFrames } from './select-frames.mjs';

const { PNG } = createRequire(new URL('../tools/render/package.json', import.meta.url))('pngjs');
const rig = JSON.parse(readFileSync('spec/render-rig.json', 'utf8'));
const bg = [1, 3, 5].map((i) => parseInt(rig.background.slice(i, i + 2), 16));
const ids = process.argv.slice(2);
const selected = Array.from(frameSources()).filter(({ fx }) => !ids.length || ids.includes(fx.id));
for (const id of ids) if (!selected.some(({ fx }) => fx.id === id)) throw Error('Unknown effect ' + id);
if (!selected.length) throw Error('No authored effects');
const root = 'out/agent-frames';
const checksum = (jpeg) => createHash('sha256').update(jpeg, 'base64').digest('hex');
const runner = await createRunner();
const encoder = await chromium.launch({ args: ['--mute-audio'] });
let done = 0,
  reused = 0,
  bytes = 0,
  short = 0;
try {
  const page = await encoder.newPage();
  for (const { fx, key, element, path, source, definition } of selected) {
    const file = join(root, key + '.json');
    if (existsSync(file)) {
      let old;
      try {
        old = JSON.parse(readFileSync(file, 'utf8'));
      } catch {
        /* Replace incomplete output. */
      }
      if (
        old?.key === key &&
        old.source === source &&
        old.definition === definition &&
        typeof old.jpeg === 'string' &&
        old.checksum === checksum(old.jpeg) &&
        Array.isArray(old.steps)
      ) {
        reused++;
        bytes += Buffer.byteLength(old.jpeg, 'base64');
        if (old.steps.length < 3) short++;
        continue;
      }
    }
    const { frames } = await runner.run({
      fxPath: path,
      element,
      seed: fx.seed,
      size: [frameSize, frameSize],
      assetRoot: process.cwd(),
    });
    if (frames.length !== rig.frames) throw Error('Rig frame count changed');
    const stats = frames.map((bytes, i) =>
      measureFrame(PNG.sync.read(bytes), bg, Math.floor(((i + 0.5) * fx.duration * 60) / rig.frames + 1e-9)),
    );
    const { indices, steps, crop } = selectFrames(stats, frameSize, fx.phases);
    const jpeg = await page.evaluate(
      async ({ images, steps, crop, bg }) => {
        const size = 192,
          gap = 3;
        const canvas = document.createElement('canvas');
        canvas.width = (size + gap) * images.length - gap;
        canvas.height = size + 23;
        const c = canvas.getContext('2d', { alpha: false });
        c.fillStyle = '#323440';
        c.fillRect(0, 0, canvas.width, canvas.height);
        c.imageSmoothingQuality = 'high';
        const [x, y, w] = crop;
        for (const [i, src] of images.entries()) {
          const img = new Image();
          img.src = src;
          await img.decode();
          const left = (size + gap) * i;
          c.fillStyle = bg;
          c.fillRect(left, 0, size, canvas.height);
          c.drawImage(img, x, y, w, w, left, 0, size, size);
          c.fillStyle = '#c8cdd8';
          c.font = '14px monospace';
          c.textAlign = 'center';
          c.fillText((steps[i] / 60).toFixed(2) + ' s', left + size / 2, size + 14);
        }
        return canvas.toDataURL('image/jpeg', 0.885).split(',')[1];
      },
      {
        images: indices.map((i) => 'data:image/png;base64,' + frames[i].toString('base64')),
        steps,
        crop,
        bg: rig.background,
      },
    );
    const record = { key, source, definition, steps, crop, jpeg, checksum: checksum(jpeg) };
    mkdirSync(dirname(file), { recursive: true });
    const temp = file + '.' + process.pid + '.tmp';
    writeFileSync(temp, JSON.stringify(record) + '\n', { flag: 'wx' });
    renameSync(temp, file);
    bytes += Buffer.byteLength(jpeg, 'base64');
    done++;
    if (steps.length < 3) {
      console.log(key, 'has only', steps.length, 'visible samples');
      short++;
    }
    if (done === 1 || done % 25 === 0)
      console.log(new Date().toISOString(), done + reused, '/', selected.length, key, bytes, 'bytes');
  }
} finally {
  await runner.close();
  await encoder.close();
}
console.log({ done, reused, short, bytes });
