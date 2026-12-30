// node scripts/check-harbor.mjs after building. All requests stay local.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { chromium, webkit } from 'playwright';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import { towers } from '../examples/harbor/harbor.mjs';

const dir = 'out/harbor',
  name = 'Tavlei-FX-Harbor';
const read = (f) => readFileSync(join(dir, f));
const bytes = read(name + '.zip');
const hash = createHash('sha256').update(bytes).digest('hex');
assert.equal(
  read(name + '.zip.sha256')
    .toString()
    .trim(),
  hash + '  ' + name + '.zip',
);
const files = unzipSync(bytes);
const file = (path) => Buffer.from(files[name + '/' + path]);
assert.equal(Object.keys(files).filter((k) => k.endsWith('.glb')).length, 8);
for (const spec of towers) {
  const glb = file('public/models/' + spec.id + '.glb');
  const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)));
  const clip = (key) => json.animations.find((a) => a.name === key).extras.events;
  assert.equal(clip('Fire').release, spec.launch);
  assert.equal(clip('Fire').ready, 2.09);
  assert.equal(clip('Build').armed, 0.81);
}
assert.ok(file('Play.html').toString().includes('Copyright'));
const html5 = unzipSync(read(name + '-HTML5.zip'));
assert.deepEqual(Object.keys(html5), ['index.html']);
assert.ok(file('Play.html').equals(html5['index.html']));
const check = 'out/harbor-check';
mkdirSync(check, { recursive: true });
const path = join(check, 'Play.html');
writeFileSync(path, file('Play.html'));
const offline = pathToFileURL(resolve(path)).href;
const base = 'https://example.test/tavlei-fx/harbor/';
const mime = {
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  html: 'text/html',
  jpg: 'image/jpeg',
};
async function play(browser, url, long) {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 734, height: 547 } });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 260));
  });
  await page.route(/^https?:/, (route) => {
    const url = route.request().url(),
      key = url.split('?')[0].slice(base.length) || 'index.html';
    if (
      !url.startsWith(base) ||
      !['index.html', 'harbor.css', 'harbor.js', 'cover.jpg', 'mark.svg'].includes(key)
    ) {
      errors.push('Unexpected request ' + url.slice(0, 96));
      return route.abort();
    }
    return route.fulfill({ contentType: mime[key.split('.').at(-1)], body: read(key) });
  });
  // Drive the real view and event handlers while controlling render times.
  // No game state, test commands or hooks are exposed by the public build.
  await page.addInitScript(() => {
    let callbacks = [],
      ms = 100;
    window.requestAnimationFrame = (callback) => callbacks.push(callback);
    window.framesForTest = (count, millis = 125) => {
      for (let i = 0; i < count; i++) {
        ms += millis;
        const next = callbacks;
        callbacks = [];
        for (const callback of next) callback(ms);
      }
    };
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (data) => {
          window.copied = data;
        },
      },
    });
  });
  const tick = (n = 1) => page.evaluate((n) => window.framesForTest(n), n);
  const text = (id) => page.locator('#' + id).textContent();
  const pressed = (selector, i = 0) =>
    page
      .locator(selector)
      .nth(i)
      .evaluate((el) => {
        if (el.disabled || !el.offsetHeight) throw Error('Not clickable ' + el.outerHTML.slice(0, 110));
        el.click();
      });
  const change = async (selector, value) => {
    await page.locator(selector).evaluate((el, value) => {
      el.value = value;
      el.dispatchEvent(new Event('change'));
    }, value);
  };
  const ready = () => page.evaluate(() => document.querySelector('#action').classList.contains('start'));
  try {
    await page.goto(url + '?lang=en');
    await page.waitForFunction(
      () => document.querySelector('#load').hidden || !document.querySelector('#retry').hidden,
      null,
      { polling: 75 },
    );
    assert.deepEqual(errors, []);
    assert.equal(await page.locator('#load').isVisible(), false);
    await tick();
    await pressed('#unity');
    await pressed('#copy');
    assert.match(
      await page.evaluate(() => window.copied),
      /Fx\.Play\("impact_surface\/liquid", at, element: "water"/,
    );
    await pressed('#three');
    await pressed('#task');
    assert.match(await page.evaluate(() => window.copied), /fx\.play\('impact_surface\/liquid:water'/);
    await change('#cue', 'impact/magic:lightning');
    assert.equal(await page.locator('#follow').isChecked(), false);
    await pressed('#preview');
    await tick(3);
    assert.equal(await text('gold'), '9');
    assert.equal(await text('hp'), '7');
    await pressed('#follow');
    for (const [width, height, lang] of [
      [320, 568, 'ru'],
      [390, 844, 'en'],
      [844, 390, 'ja'],
      [768, 1024, 'zh'],
      [1300, 800, 'en'],
    ]) {
      await page.setViewportSize({ width, height });
      await change('#lang', lang);
      await page.waitForTimeout(95);
      await tick();
      const layout = await page.evaluate(() => {
        const board = document.querySelector('#board').getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          off: Math.ceil(document.querySelector('#game').getBoundingClientRect().bottom - innerHeight),
          pads: [...document.querySelectorAll('#sites button')].every((b) => {
            const r = b.getBoundingClientRect();
            return (
              r.left >= board.left && r.top >= board.top && r.right <= board.right && r.bottom <= board.bottom
            );
          }),
        };
      });
      assert.equal(layout.overflow, 0);
      assert.ok(layout.off <= 6, JSON.stringify({ width, height, layout }));
      assert.ok(layout.pads, JSON.stringify({ width, height, layout }));
    }
    await page.setViewportSize({ width: 640, height: 465 });
    await page.waitForTimeout(125);
    await pressed('#speed');
    await tick();
    assert.equal(await text('speed'), '2×');
    // Compare the two central pads before spending the first nine coins.
    await pressed('#build button', 2);
    const pad = (i) => page.locator('#sites button').nth(i);
    const centre = async (i) => {
      const box = await pad(i).boundingBox();
      return [box.x + box.width / 2, box.y + box.height / 2];
    };
    const tap = async (i) => {
      await page.touchscreen.tap(...(await centre(i)));
      await tick();
    };
    await change('#lang', 'ja');
    await tap(1);
    assert.equal(await text('gold'), '9');
    assert.equal(await text('sight'), '射程内の道 27%');
    await tap(2);
    assert.equal(await text('gold'), '9');
    assert.equal(await text('sight'), '射程内の道 52%');
    assert.equal(await pad(2).innerText(), '✓');
    assert.equal(await pad(1).innerText(), '+');
    await page.keyboard.press('Escape');
    await tick();
    assert.equal(await pad(2).innerText(), '+');
    await change('#lang', 'en');
    await pad(1).focus();
    await tick();
    assert.match(await pad(1).getAttribute('aria-label'), /Route covered 27%/);
    await page.mouse.move(...(await centre(2)));
    await tick();
    assert.equal(await text('sight'), 'Route covered 52%');
    assert.equal(await text('gold'), '9');
    await tap(4);
    assert.equal(await text('gold'), '9');
    await tap(4);
    assert.equal(await text('gold'), '0');
    await tick(5);
    await pressed('#sites button', 4);
    await pressed('#sell');
    assert.equal(await text('gold'), '6');
    await pressed('#pause');
    await pressed('#reset');
    await pressed('#continue');
    assert.equal(await text('gold'), '9');
    await pressed('#speed');
    await tick();
    const plan = [[[2, 1]], [[1, 0]], [[4, 2], [2]], [[3, 2], [4], [1]], [[2], [0]]];
    for (const [wave, orders] of plan.entries()) {
      for (const [i, kind] of orders) {
        if (kind === undefined) {
          await pressed('#sites button', i);
          await pressed('#upgrade');
          await pressed('#back');
        } else {
          await pressed('#build button', kind);
          await pressed('#sites button', i);
        }
      }
      await tick(5);
      await pressed('#action');
      await tick(7);
      if (!wave) {
        assert.match(await text('sample'), /fx\.play\('/);
        await pressed('#pause');
        const code = await text('sample');
        await tick(8);
        assert.equal(await text('sample'), code);
        await pressed('#continue');
        if (!long) return;
      } else {
        await pressed('#action');
        assert.ok(await page.locator('#action').isDisabled());
        if (wave === 1) {
          assert.ok(await page.locator('#frost').isVisible());
          assert.equal(await text('chilled'), 'Speed −61%');
          assert.equal(await text('duration'), '2.5 s');
          await pressed('#pause');
          await tick(5);
          assert.equal(await text('duration'), '2.5 s');
          await pressed('#continue');
          await tick(2);
          assert.match(await text('duration'), /^2\.[0-4] s$/);
        }
      }
      for (let i = 0; i < 38; i++) {
        if ((await ready()) || (await page.locator('#sheet').isVisible())) break;
        await tick(6);
      }
      assert.equal(await text('hp'), '7');
      assert.deepEqual(errors, []);
      if (wave === 4) {
        assert.equal(await text('subject'), 'Harbor safe');
        assert.match(await text('description'), /Enemies stopped 73/);
        await pressed('#continue');
        assert.equal(await text('wave'), 'Wave 1/5');
      } else assert.ok(await ready(), 'The wave never ended');
      console.log('Wave', wave + 1, 'ok');
    }
    await pressed('#speed');
    for (let wave = 0; wave < 2; wave++) {
      await pressed('#action');
      await tick(150);
    }
    assert.equal(await text('hp'), '0');
    assert.equal(await text('subject'), 'Beacon down');
    await pressed('#continue');
    assert.equal(await text('gold'), '9');
  } finally {
    await page.close();
    assert.deepEqual(errors, []);
  }
}
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(
    engine === chromium
      ? { headless: true, args: ['--enable-unsafe-swiftshader', '--mute-audio'] }
      : { headless: true },
  );
  try {
    for (const url of [base, offline]) {
      await play(browser, url, engine === chromium && url === offline);
      console.log(engine.name(), url === base ? 'web' : 'offline', 'OK');
    }
  } finally {
    await browser.close();
  }
}
