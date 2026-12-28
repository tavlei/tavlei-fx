// Serve the static guide under a real URL prefix, offline and without a test server.
import { chromium } from 'playwright';
import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { looks, snippet, task } from '../examples/flight/flight.mjs';

const base = 'https://tavlei.github.io/tavlei-fx/guides/moving-wings/';
const root = 'out/guides/moving-wings/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
const faults = [],
  requests = [];
async function page(live = false, disableGL = false) {
  const p = await browser.newPage({ reducedMotion: live ? 'no-preference' : 'reduce' });
  p.on('pageerror', (err) => faults.push(err.message));
  p.setDefaultTimeout(12000);
  await p.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const rel = url.pathname.slice(new URL(base).pathname.length) || 'index.html';
    if (!url.href.startsWith(base) || !/^[a-zA-Z0-9_./-]+$/.test(rel) || !existsSync(join(root, rel))) {
      faults.push(url.href);
      return route.abort();
    }
    requests.push(rel);
    return route.fulfill({ path: join(root, rel) });
  });
  await p.addInitScript((disable) => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (value) => {
          window.copied = value;
        },
      },
      configurable: true,
    });
    if (disable) {
      const old = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind.startsWith('webgl') ? null : old.call(this, kind, ...args);
      };
    }
  }, disableGL);
  return p;
}

try {
  const p = await page();
  const ready = () => p.locator('#height:enabled').waitFor();
  const copy = async (id) => {
    await p.click('#' + id);
    return p.evaluate(() => window.copied);
  };
  const set = (value) =>
    p.locator('#height').evaluate((el, v) => {
      el.value = String(v);
      el.dispatchEvent(new Event('input'));
    }, value);
  await p.goto(base + '?engine=unity&look=holy&height=1.55&token=drop#private');
  await ready();
  assert.equal(await p.textContent('#pause'), 'Resume');
  assert.equal(await p.textContent('#metres'), '1.55 m');
  assert.equal(requests.filter((x) => x.endsWith('.png')).length, 0);
  assert.equal(await copy('share'), base + '?height=1.55&look=holy&engine=unity&still=1');
  await p.click('#land');
  assert.equal(await p.inputValue('#height'), '0');
  assert.match(await p.textContent('#state'), /stopped/);
  await p.click('#land');
  assert.equal(await p.inputValue('#height'), '1.55');
  await p.focus('#height');
  await p.keyboard.press('ArrowUp');
  assert.equal(await p.textContent('#metres'), '1.60 m');
  for (const look of looks) {
    await p.click('[data-look=' + look.key + ']');
    await ready();
    assert.equal(await p.getAttribute('[data-look=' + look.key + ']', 'aria-pressed'), 'true');
    for (const engine of ['three', 'unity']) {
      await p.click('[data-engine=' + engine + ']');
      assert.equal(await p.textContent('#sample'), snippet(look, engine));
      assert.equal(await copy('copy'), snippet(look, engine));
      assert.equal(await copy('agent'), task(look, engine));
    }
    await set(0);
    const ground = await p.locator('canvas').screenshot();
    await set(1.8);
    const air = await p.locator('canvas').screenshot();
    assert.ok(air.length > 16000 && !air.equals(ground), look.key);
    assert.equal(await p.locator('#still').isHidden(), true);
    await set(0);
    await set(1.35);
    await p.click('#land');
    await p.click('#land');
  }
  assert.equal(requests.filter((x) => x.endsWith('.png')).length, 2);
  for (const width of [320, 360, 414, 610, 768, 860, 1024, 1050, 1200, 1480]) {
    await p.setViewportSize({ width, height: 869 });
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    const overflow = await p.evaluate(() =>
      [...document.querySelectorAll('.switch, .settings, .lesson, .movement, .bar')].some(
        (x) => x.scrollWidth > x.clientWidth + 1,
      ),
    );
    assert.equal(overflow, false, 'control overflow at ' + width);
  }
  await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await p.click('#agent');
  assert.equal(await p.inputValue('#copy-result textarea'), task(looks[2], 'unity'));
  await p.click('[data-engine=three]');
  assert.equal(await p.locator('#copy-result textarea').count(), 0);
  await p.close();

  const moving = await page(true);
  await moving.goto(base + '?height=0');
  await moving.locator('#land:enabled').waitFor();
  await moving.click('#land');
  await moving.waitForFunction(() => Number(document.querySelector('#height').value) > 0.7);
  await moving.click('#land');
  await moving.waitForFunction(() => document.querySelector('#height').value === '0');
  await moving.click('#land');
  await moving.waitForFunction(() => document.querySelector('#height').value === '1.35');
  await moving.click('#pause');
  await moving.click('[data-look=flame]');
  await moving.click('[data-look=holy]');
  await moving.waitForSelector('#height:enabled');
  assert.match(await moving.textContent('#effect'), /holy/);
  await moving.close();

  const flat = await page(false, true);
  await flat.goto(base + '?look=flame&engine=unity');
  await flat.locator('#fallback:visible').waitFor();
  assert.ok(await flat.isDisabled('#land'));
  assert.equal(await flat.textContent('#sample'), snippet(looks[2], 'unity'));
  await flat.click('#copy');
  assert.equal(await flat.evaluate(() => window.copied), snippet(looks[2], 'unity'));
  await flat.close();
  assert.deepEqual(faults, []);
  console.log(
    'Passed three presets, flight and landing, ten widths, clipboard, links, motion preferences and WebGL fallback.',
  );
} finally {
  await browser.close();
}
