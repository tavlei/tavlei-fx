import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import {
  defaultScene,
  settings,
  sceneUrl,
  depthCode,
  request,
  snippet,
  palettes,
  maxFrame,
} from '../examples/ground/ground.mjs';

const root = 'https://guide.invalid/tavlei-fx/guides/ground-contact/';
const folder = 'out/guides/ground-contact';
async function verify(app, name) {
  const b = await app.launch({
    args: app === chromium ? ['--mute-audio', '--enable-unsafe-swiftshader'] : ['--mute-audio'],
  });
  try {
    const errors = [];
    async function page(disabled = false) {
      const p = await b.newPage({ viewport: { width: 1200, height: 926 }, reducedMotion: 'reduce' });
      p.setDefaultTimeout(16500);
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('response', (r) => {
        if (!r.ok()) errors.push(r.status() + ' ' + r.url());
      });
      await p.route('**/*', (route) => {
        const url = new URL(route.request().url());
        const file = url.pathname.slice(new URL(root).pathname.length) || 'index.html';
        if (!url.href.startsWith(root) || !/^[\w.-]+$/.test(file) || file.includes('..')) {
          errors.push(url.href);
          return route.abort();
        }
        return route.fulfill({ path: join(folder, file) });
      });
      await p.addInitScript((disabled) => {
        if (disabled) {
          const get = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (key, ...opts) {
            return key === 'webgl2' ? null : get.call(this, key, ...opts);
          };
        }
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            writeText: async (value) => {
              window.lastCopy = value;
            },
          },
          configurable: true,
        });
      }, disabled);
      return p;
    }
    const p = await page();
    await p.goto(root);
    await p.locator('#angle').waitFor();
    assert.equal(await p.inputValue('#angle'), String(defaultScene.degrees));
    assert.equal(await p.inputValue('#frame'), String(defaultScene.frame));
    assert.equal(await p.locator('canvas').count(), 1);
    const copy = async (selector) => {
      await p.click(selector);
      return p.evaluate(() => window.lastCopy);
    };
    const move = (field, value) =>
      p.locator(field).evaluate((el, value) => {
        el.value = value;
        el.dispatchEvent(new Event('input'));
      }, String(value));
    assert.equal(await copy('[data-copy=material]'), depthCode);
    for (const palette of palettes) {
      await p.click('[data-color=' + palette + ']');
      assert.equal(await copy('[data-copy=call]'), snippet(palette));
      assert.equal(await copy('[data-copy=task]'), request(palette));
      const deep = new URL(await p.locator('#module').getAttribute('href'), root);
      assert.equal(deep.searchParams.get('fx'), 'nova/ring:' + palette);
      assert.equal(deep.searchParams.get('event'), 'landing');
    }
    const snap = () => p.locator('canvas').screenshot();
    const normal = await snap();
    assert.ok(normal.length > 32000);
    await p.selectOption('#compare', 'through');
    assert.equal(await p.textContent('#before'), 'Depth test off');
    assert.ok(!normal.equals(await snap()));
    await p.uncheck('#step');
    const noStep = await snap();
    await move('#angle', 54);
    assert.ok(!noStep.equals(await snap()));
    await move('#frame', 4);
    await move('#frame', 28);
    const state = { frame: 28, degrees: 54, compare: 'through', obstruction: false, element: 'arcane' };
    assert.equal(await copy('#share'), sceneUrl(state));
    const url = new URL(await p.evaluate(() => window.lastCopy));
    await p.goto(root + url.search);
    await p.locator('canvas').waitFor();
    assert.deepEqual(settings(new URL(p.url()).search), state);
    assert.equal(await p.inputValue('#frame'), '28');
    assert.equal(await p.inputValue('#angle'), '54');
    assert.equal(await p.isChecked('#step'), false);
    assert.equal(await p.textContent('#time'), '0.47 s');
    assert.equal(await p.inputValue('#compare'), 'through');
    assert.equal(await p.textContent('#call'), snippet('arcane'));
    await p.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
    );
    await p.click('#share');
    assert.equal(await p.inputValue('#share-status textarea'), sceneUrl(state));
    await p.click('#reset');
    assert.equal(await p.locator('textarea').count(), 0);
    assert.equal(await p.isChecked('#step'), true);
    await p.click('#play');
    await p.waitForFunction(() => Number(document.querySelector('#frame').value) > 4);
    await p.click('#play');
    assert.equal(await p.textContent('#play'), 'Resume');
    const paused = await p.inputValue('#frame');
    await p.waitForTimeout(120);
    assert.equal(await p.inputValue('#frame'), paused);
    await p.click('#play');
    await p.waitForFunction((max) => Number(document.querySelector('#frame').value) === max, maxFrame);
    assert.equal(await p.textContent('#play'), 'Replay');
    await p.click('#reset');
    for (const width of [320, 360, 390, 414, 628, 630, 756, 800, 1024, 1200, 1440]) {
      await p.setViewportSize({ width, height: 873 });
      const info = await p.evaluate(() => {
        const doc = document.documentElement;
        const children = [
          ...document.querySelectorAll('#views, #controls, .row, .timeline, pre, section, .tools'),
        ];
        const pair = [...document.querySelectorAll('#captions span')].map((n) => n.getBoundingClientRect());
        return {
          scroll: doc.scrollWidth,
          overflow: children.filter((n) => n.clientWidth + 1 < n.scrollWidth).map((n) => n.id || n.className),
          stack: pair[1].top > pair[0].top,
        };
      });
      assert.equal(info.scroll, width);
      const aligned = await p.locator('.timeline label').evaluateAll((labels) =>
        labels.every((label) => {
          const text = document.createRange();
          text.selectNodeContents(label.firstChild);
          const value = label.querySelector('output').getBoundingClientRect();
          const line = text.getBoundingClientRect();
          return (
            line.right <= value.left &&
            Math.min(line.bottom, value.bottom) > Math.max(line.top, value.top) &&
            label.scrollWidth <= label.clientWidth + 1
          );
        }),
      );
      assert.ok(aligned, name + ' wraps a time or angle at ' + width);
      assert.equal(info.stack, width < 630);
      if (process.env.VISUAL && [320, 390, 800, 1200].includes(width))
        await p.screenshot({
          path: 'out/ground-' + name + '-' + width + '.jpg',
          quality: 90,
          fullPage: true,
        });
    }
    const still = await page(true);
    await still.goto(root + '?element=fire');
    await still.locator('#fallback').waitFor();
    assert.equal(await still.locator('#controls').isVisible(), false);
    assert.equal(await still.locator('#cover').evaluate((n) => n.naturalWidth), 1200);
    await still.click('[data-copy=call]');
    assert.equal(await still.evaluate(() => window.lastCopy), snippet('fire'));
    assert.deepEqual(errors, []);
    console.log(name, 'ground contact, ledge, 3 palettes, 11 widths, pause, share, copy and no WebGL passed');
  } finally {
    await b.close();
  }
}
await verify(chromium, 'chromium');
await verify(webkit, 'webkit');
