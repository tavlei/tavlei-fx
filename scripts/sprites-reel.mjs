// A two-row contact sheet made from the actual renders in the sprite
// pack. Start with a full set of silhouettes in browsers showing frame 0.
// FFMPEG=/path/to/ffmpeg node scripts/sprites-reel.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const folder = resolve(process.argv[2] ?? 'out/sprites');
const output = resolve(process.argv[3] ?? 'docs/media/sprite-cast.webp');
assert.ok(output.endsWith('.webp'));
const tmp = mkdtempSync(join(tmpdir(), 'sprites-reel-'));
const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
  await page.goto(pathToFileURL(join(folder, 'Open.html')).href);
  await page.evaluate(async () => {
    const cards = [
      ['Crescent wings', 1.32, 13, 9],
      ['Glacial shelf', 1.23, 13, -7],
      ['Familiar', 1.26, 21, 3],
      ['Event horizon', 1.35, 15, 0],
      ['Tome', 1.2, 17, -4],
      ['Sunset strait', 1.21, 17, 0],
      ['Windmill', 1.34, 8, 6],
      ['Airship', 1.22, 13, 4],
      ['Bee farm', 1.18, 17, 5],
      ['Steam train', 1.3, 24, -3],
      ['Moon library', 1.28, 6, 8],
      ['Fair wheel', 1.35, 5, 4],
    ];
    const w = 184,
      h = 175,
      W = 6 * w,
      H = h * 2 + 12;
    const board = document.createElement('canvas');
    board.width = W;
    board.height = H;
    const g = board.getContext('2d');
    const list = await Promise.all(
      cards.map(async ([name, zoom, at, dy], i) => {
        const row = window.tavleiSprites.find((v) => v.title === name);
        if (!row) throw Error('Missing ' + name);
        const image = new Image();
        image.src = './sheets/' + row.name + '/effect.png';
        await image.decode();
        return { image, at, dy, zoom };
      }),
    );
    // File URL images may taint a canvas. Capture the browser surface.
    document.body.replaceChildren(board);
    Object.assign(document.body.style, {
      margin: '0',
      padding: '0',
      display: 'block',
      overflow: 'hidden',
      background: '#0c1019',
    });
    Object.assign(board.style, {
      display: 'block',
      width: W + 'px',
      height: H + 'px',
      position: 'fixed',
      inset: '0',
      maxWidth: 'none',
    });
    window.frame = (t) => {
      g.fillStyle = '#0b101b';
      g.fillRect(0, 0, W, H);
      const streak = g.createLinearGradient(0, 0, W, 0);
      streak.addColorStop(0, '#644fc2');
      streak.addColorStop(0.25, '#40b7c1');
      streak.addColorStop(0.63, '#ed8245');
      streak.addColorStop(1, '#a94682');
      g.fillStyle = streak;
      g.fillRect(0, 0, W, 3);
      for (const [i, card] of list.entries()) {
        const { image, at, zoom, dy } = card;
        const x = ((i % 6) + 0.5) * w,
          y = Math.floor(i / 6) * h + h / 2 + 7;
        const glow = g.createRadialGradient(x, y, 0, x, y, h * 0.665);
        glow.addColorStop(0, ['#281c45', '#102945', '#371f2a', '#281c42', '#3c2419', '#32233d'][i % 6]);
        glow.addColorStop(1, '#0b101b00');
        g.fillStyle = glow;
        g.fillRect(x - w * 0.68, y - h * 0.65, w * 1.36, h * 1.3);
        const tile = (at + t) % 36;
        const side = Math.round(zoom * h);
        g.drawImage(
          image,
          (tile % 6) * 256,
          Math.floor(tile / 6) * 256,
          256,
          256,
          x - side / 2,
          y - side / 2 + dy,
          side,
          side,
        );
      }
    };
  });
  await page.setViewportSize({ width: 1104, height: 362 });
  for (let i = 0; i < 36; i++) {
    await page.evaluate((t) => window.frame(t), i);
    const frame = await page.screenshot();
    writeFileSync(join(tmp, String(i).padStart(2, '0') + '.png'), frame);
    if (i === 0) writeFileSync(output.replace(/\.webp$/, '.png'), frame);
  }
  const result = spawnSync(process.env.FFMPEG ?? 'ffmpeg', [
    '-v',
    'error',
    '-y',
    '-framerate',
    '12',
    '-i',
    join(tmp, '%02d.png'),
    '-c:v',
    'libwebp_anim',
    '-loop',
    '0',
    '-quality',
    '88',
    output,
  ]);
  if (result.error) throw result.error;
  assert.equal(result.status, 0, result.stderr?.toString());
  console.log(output);
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
