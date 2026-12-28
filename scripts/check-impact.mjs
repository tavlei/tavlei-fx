// Run from the checkout root after building the impact example.
import { chromium } from 'playwright';
import { strict as assert } from 'node:assert';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { shots, snippet, task } from '../examples/impact/story.mjs';

const site = 'https://tavlei.github.io/tavlei-fx/guides/projectile-impact/';
const root = 'out/guides/projectile-impact/';
const tmp = mkdtempSync(resolve('out-check-impact-'));
try {
  const file = join(tmp, 'example.ts');
  writeFileSync(
    file,
    [
      "import type {Fx} from '../runtimes/web/src/api';",
      "import type {Object3D} from 'three';",
      'declare const fx:Fx, target:Object3D, muzzle:Object3D;',
      ...shots.map((s) => '{\n' + snippet(s, 'three') + '\n}'),
    ].join('\n'),
  );
  execFileSync(
    'node_modules/.bin/tsc',
    [
      '--strict',
      '--noEmit',
      '--target',
      'ES2022',
      '--module',
      'esnext',
      '--moduleResolution',
      'bundler',
      '--skipLibCheck',
      file,
    ],
    { stdio: 'inherit' },
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const bad = [];
  await ctx.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const relative = url.pathname.slice(new URL(site).pathname.length) || 'index.html';
    if (!url.href.startsWith(site) || !/^[a-z]+[.](html|jpg|css|svg|js)$/.test(relative)) {
      bad.push(url.href);
      return route.abort();
    }
    return route.fulfill({ path: join(root, relative) });
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(14000);
  p.on('pageerror', (err) => bad.push(err.message));
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(s) {
          window.lastCopy = s;
        },
      },
    });
  });
  const copy = () => p.evaluate(() => window.lastCopy);
  const text = (id) => p.locator('#' + id).innerText();
  const click = (id) => p.locator('#' + id).click();
  const pick = (kind, key) => p.locator('[data-' + kind + '="' + key + '"]').click();
  const pressed = (kind, key) => p.locator('[data-' + kind + '="' + key + '"]').getAttribute('aria-pressed');
  const change = (id, val) =>
    p.locator('#' + id).evaluate((e, v) => {
      e.value = String(v);
      e.dispatchEvent(new Event('input', { bubbles: true }));
    }, val);
  await p.goto(site);
  await p.locator('#play:enabled').waitFor();
  assert.equal(await p.locator('#play').getAttribute('aria-label'), 'Play');
  assert.equal(await text('clock'), '0.56 s');
  assert.equal(await p.locator('#still').evaluate((e) => e.naturalWidth), 1200);
  assert.equal(await p.locator('#still').isVisible(), false);
  assert.equal(await p.locator('canvas').count(), 1);
  const arrivals = { arc: 700, straight: 550, homing: 640 };
  for (const s of shots) {
    await pick('shot', s.key);
    for (const mode of ['timer', 'hit']) {
      await pick('trigger', mode);
      await click('inspect');
      const hit = arrivals[s.key];
      assert.equal(await text('clock'), (((mode === 'hit' ? hit : 500) + 60) / 1000).toFixed(2) + ' s');
      assert.equal(
        await text('result'),
        mode === 'hit' ? 'In sync at ' + hit + ' ms' : hit - 500 + ' ms early',
      );
      assert.equal(await text('burst'), s.burst);
      for (const engine of ['unity', 'three']) {
        await pick('engine', engine);
        assert.equal(await text('source'), snippet(s, engine));
        await click('copy');
        assert.equal(await copy(), snippet(s, engine));
        await click('task');
        assert.equal(await copy(), task(s, engine));
        const preview = new URL(await p.locator('#flight').getAttribute('href'), site);
        assert.equal(preview.searchParams.get('fx'), s.flight);
        assert.equal(preview.searchParams.get('engine'), engine);
      }
    }
  }
  await pick('engine', 'unity');
  await change('lift', 0.4);
  await change('time', 370);
  await click('share');
  const frame = await copy();
  assert.equal(new URL(frame).searchParams.get('at'), '370');
  assert.ok(frame.startsWith(site));
  await p.goto(frame);
  await p.locator('#play:enabled').waitFor();
  assert.equal(await text('clock'), '0.37 s');
  assert.equal(await text('distance'), '0.4 units');
  assert.equal(await pressed('shot', 'homing'), 'true');
  assert.equal(await pressed('engine', 'unity'), 'true');
  assert.equal(await pressed('trigger', 'hit'), 'true');
  await click('play');
  await p.waitForFunction(() => Number(document.querySelector('#time').value) > 410);
  await click('play');
  const paused = await text('clock');
  await p.waitForTimeout(190);
  assert.equal(await text('clock'), paused);
  await change('time', 2250);
  await click('again');
  await p.waitForFunction(() => Number(document.querySelector('#time').value) > 90);
  await click('play');
  assert.notEqual(await text('clock'), '2.25 s');
  await p.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw Error('blocked');
    };
  });
  await click('share');
  assert.ok((await p.locator('#share-result textarea').inputValue()).startsWith(site));
  await click('copy');
  assert.equal(await p.locator('#copy-result textarea').inputValue(), snippet(shots[2], 'unity'));
  await pick('engine', 'three');
  assert.equal(await p.locator('textarea').count(), 0);
  for (const width of [320, 390, 640, 641, 820, 980, 981, 1180, 1680]) {
    await p.setViewportSize({ width, height: 760 });
    await p.waitForTimeout(65);
    assert.ok(
      await p.evaluate(() => {
        const c = document.querySelector('canvas');
        return (
          document.documentElement.scrollWidth === innerWidth &&
          c.height > 130 &&
          c.width > 270 &&
          [...document.querySelectorAll('input,button,select')].every((e) => {
            const r = e.getBoundingClientRect();
            return r.width > 20 && r.left >= 0 && r.right <= innerWidth;
          })
        );
      }),
      'Layout at ' + width,
    );
  }
  await p.goto(site + '?engine=unknown&shot=invalid&trigger=invalid&at=-1&lift=bad');
  await p.locator('#play:enabled').waitFor();
  assert.equal(await text('source'), snippet(shots[0], 'three'));
  assert.equal(await text('clock'), '0.56 s');
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      return kind.startsWith('webgl') ? null : original.call(this, kind, ...rest);
    };
  });
  await p.goto(site);
  await p.locator('#fallback').waitFor();
  assert(await p.locator('#play').isDisabled());
  assert(await p.locator('#still').isVisible());
  await pick('engine', 'unity');
  assert.equal(await text('source'), snippet(shots[0], 'unity'));
  assert.deepEqual(bad, []);
  console.log(
    'Passed typed examples, 3 trajectories, both triggers, 9 widths, replay, sharing, clipboard, reduced motion and WebGL fallback.',
  );
} finally {
  await browser.close();
}
