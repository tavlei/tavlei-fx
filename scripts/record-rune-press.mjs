// From a built Rune Break starter. An optional ffmpeg executable enables
// the full solve video. Capture actual casts, with no external media or sound.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { seals, shortestPlan } from '../examples/fiber/puzzles.mjs';

const [game, output, encoder] = process.argv.slice(2);
if (!game || !output || !existsSync(join(game, 'index.html'))) {
  throw Error('node scripts/record-rune-press.mjs out/rune/dist out/stills [ffmpeg]');
}
mkdirSync(output, { recursive: true });
const base = 'https://runes.invalid/fiber/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
const errors = [];
async function load(lang, width, height, level) {
  const p = await browser.newPage({
    viewport: { width, height },
    locale: 'en-US',
    reducedMotion: 'no-preference',
  });
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('**/*', (route) => {
    const u = route.request().url(),
      rel = u.split('?')[0].slice(base.length) || 'index.html';
    if (!u.startsWith(base) || !/^[\w./-]+$/.test(rel) || rel.includes('..')) {
      errors.push(u);
      return route.abort();
    }
    return route.fulfill({ path: join(game, rel) });
  });
  await p.clock.install({ time: new Date('2026-12-28T00:00:00Z') });
  await p.clock.pauseAt(new Date('2026-12-28T00:00:02Z'));
  await p.goto(base + '?lang=' + lang + (level ? '&seal=' + level : ''), { waitUntil: 'networkidle' });
  await p.clock.runFor(600);
  await p.locator('header .mode').waitFor({ timeout: 6000 });
  assert.equal(await p.evaluate(() => document.documentElement.lang), lang);
  return p;
}

async function record() {
  const p = await load('en', 1280, 720, 5);
  const fps = 30;
  const plan = shortestPlan(seals[4]);
  assert.deepEqual(plan, [2, 1, 0, 2, 1]);
  const ff = spawn(
    encoder,
    [
      '-hide_banner',
      '-nostdin',
      '-loglevel',
      'error',
      '-n',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-map_metadata',
      '-1',
      '-an',
      '-vcodec',
      'libx264',
      '-preset',
      'medium',
      '-threads',
      '4',
      '-vf',
      'scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-crf',
      '18',
      '-movflags',
      '+faststart',
      join(output, 'five-casts.mp4'),
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  const done = once(ff, 'close');
  ff.stdin.on('error', () => {});
  try {
    for (let i = 0; i < 345; i++) {
      const turn = (i - 21) / 60;
      if (Number.isInteger(turn) && turn < plan.length) {
        assert.equal(await p.locator('.stats b').first().textContent(), String(turn));
        await p.keyboard.press(String(plan[turn] + 1));
        console.log('Cast', turn + 1);
      }
      const stamp = (n) => Math.round((1000 * n) / fps);
      await p.clock.runFor(stamp(i + 1) - stamp(i));
      const frame = await p.screenshot({ type: 'jpeg', quality: 95 });
      if (ff.exitCode !== null || ff.signalCode) throw Error('Encoder stopped');
      await new Promise((ok, fail) => ff.stdin.write(frame, (e) => (e ? fail(e) : ok())));
    }
    assert.match(await p.getByRole('status').textContent(), /Perfect!.*5 casts/);
  } finally {
    ff.stdin.end();
    const [rc] = await done;
    assert.equal(rc, 0);
    await p.close();
  }
}
try {
  for (const [name, lang, w, h, level, ms] of [
    ['three-hits', 'en', 1440, 810, 5, 404],
    ['three-hits-ja', 'ja', 1440, 810, 5, 404],
    ['ember', 'en', 1440, 810, 0, 368],
    ['seal-twelve', 'ja', 1080, 1920, 12, 409],
    ['lightning', 'zh', 1440, 810, 5, 309],
    ['first-seal', 'ru', 1440, 810, 1, 373],
    ['icon', 'en', 512, 512, 0, 380],
  ]) {
    const p = await load(lang, w, h, level);
    if (name === 'icon')
      await p.addStyleTag({ content: 'header,footer,.score,.controls{display:none!important}' });
    if (name.startsWith('three-hits')) {
      await p.keyboard.press('3');
      await p.clock.runFor(1400);
      assert.equal(await p.locator('.stats b').first().textContent(), '1');
      await p.keyboard.press('2');
    } else await p.keyboard.press(name === 'lightning' ? '3' : '1');
    await p.clock.runFor(ms);
    await p.screenshot({ path: join(output, name + '.jpg'), quality: 93 });
    console.log(name, w, h);
    await p.close();
  }
  if (encoder) await record();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
