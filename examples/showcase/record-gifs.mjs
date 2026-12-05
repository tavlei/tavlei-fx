// Records the README GIFs (docs/media/*.gif) from this showcase: fixed time steps, canvas frames -> gifenc.
//   1. serve the showcase: `npx vite examples/showcase --port 4810` (from the repo root)
//   2. `node examples/showcase/record-gifs.mjs docs/media [arena,fireball,...]`
// Uses playwright, pngjs and gifenc from the repo's tools/render workspace (`npm ci` at the root).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(new URL('../../tools/render/package.json', import.meta.url));
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const { GIFEncoder, quantize, applyPalette } = require('gifenc');

const base = process.env.SHOWCASE_URL ?? 'http://localhost:4810/';
const out = process.argv[2] ?? 'docs/media';
mkdirSync(out, { recursive: true });
const FPS = 25;

const only = process.argv[3]?.split(',');
// name, camera (x,y,z,lookX,lookY,lookZ), size, seconds, casts at the start, timed casts [second, action]
const jobs0 = [
  { name: 'arena', w: 800, h: 400, secs: 7.2, setup: ['torch', 'shield'], timed: [[0.2, 'fireball'], [2.2, 'beam'], [4.4, 'frost'], [4.9, 'slash'], [5.6, 'coin']] },
  { name: 'fireball', cam: '0,1.2,4.6,0,0.8,0', w: 480, h: 270, secs: 3.4, setup: [], timed: [[0, 'fireball']] },
  { name: 'frost', cam: '0,1.2,4.6,0,0.8,0', w: 480, h: 270, secs: 2.2, setup: [], timed: [[0, 'frost']] },
  { name: 'beam', cam: '0.3,1.6,5.0,0.6,1.4,0', w: 480, h: 270, secs: 2.2, setup: [], timed: [[0, 'beam']] },
  { name: 'slash', cam: '1.15,1.5,5.6,1.15,1.1,0', w: 480, h: 270, secs: 1.4, setup: [], timed: [[0, 'slash']] },
  { name: 'shield', cam: '-2.4,1.3,3.2,-2.4,0.5,0', w: 480, h: 270, secs: 2.4, setup: [], timed: [[0, 'shield']] },
  { name: 'coin', cam: '0,1.2,3.6,0,0.8,1', w: 480, h: 270, secs: 1.6, setup: [], timed: [[0, 'coin']] },
  { name: 'torch', cam: '-4.2,1.9,0.6,-4.2,1.7,-2.2', w: 480, h: 270, secs: 2.4, setup: [], timed: [[0, 'torch']] },
];
const jobs = only ? jobs0.filter((j) => only.includes(j.name)) : jobs0;

const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--mute-audio'] });
for (const j of jobs) {
  const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 1 });
  await page.goto(`${base}?capture=none&w=${j.w}&h=${j.h}${j.cam ? '&cam=' + j.cam : ''}`);
  await page.waitForFunction(() => window.__ready === true);
  await page.evaluate((s) => s.forEach((a) => window.__cast(a)), j.setup);
  if (j.setup.length) await page.evaluate(() => { for (let i = 0; i < 30; i++) window.__step(1 / 60); }); // warm loops up
  const gif = GIFEncoder();
  const n = Math.round(j.secs * FPS);
  let t = 0;
  const timed = [...j.timed];
  for (let i = 0; i < n; i++) {
    while (timed.length && timed[0][0] <= t + 1e-6) await page.evaluate((a) => window.__cast(a), timed.shift()[1]);
    const url = await page.evaluate(([steps, fps]) => {
      for (let k = 0; k < steps; k++) window.__step(1 / fps / steps); // two half-steps per frame
      return document.querySelector('canvas').toDataURL('image/png');
    }, [2, FPS]);
    t += 1 / FPS;
    const png = PNG.sync.read(Buffer.from(url.split(',')[1], 'base64'));
    const palette = quantize(png.data, 256);
    gif.writeFrame(applyPalette(png.data, palette), png.width, png.height, { palette, delay: 1000 / FPS });
  }
  gif.finish();
  writeFileSync(`${out}/${j.name}.gif`, gif.bytes());
  console.log(j.name, n, 'frames', (gif.bytes().length / 1024).toFixed(0), 'KB');
  await page.close();
}
await browser.close();
