import { chromium, webkit } from 'playwright';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { surfaces, slug } from '../examples/footfalls/stride.mjs';

const record = process.argv[2] === '--cover';
const archive = !record && process.argv[2];
const tmp = archive ? mkdtempSync(join(tmpdir(), 'Trail offline ')) : null;
const base = 'https://test.invalid/tavlei-fx/';
const online = base + 'guides/footfalls/';
let offline;
const errors = [];
if (tmp) {
  const entries = unzipSync(readFileSync(archive));
  for (const [name, bytes] of Object.entries(entries)) {
    assert.ok(/^Tavlei-FX-Studies\/[\w./-]+$/.test(name) && !name.includes('..'));
    const dest = join(tmp, name);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, bytes);
  }
  offline = pathToFileURL(join(tmp, 'Tavlei-FX-Studies', 'Walk.html')).href;
}
async function check(engine) {
  const browser =
    engine === chromium
      ? await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] })
      : await webkit.launch();
  async function visit(local, disabled = false) {
    const p = await browser.newPage({
      viewport: { width: 1200, height: 870 },
      reducedMotion: 'reduce',
      offline: local,
      hasTouch: true,
    });
    p.setDefaultTimeout(13000);
    p.on('pageerror', (e) => errors.push(e.message.slice(0, 175)));
    p.on('console', (m) => {
      if (m.type() === 'error')
        errors.push(m.text().slice(0, 165) + ' ' + m.location().url.split('/').pop().slice(0, 58));
    });
    await p.addInitScript((disable) => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (s) => {
            window.lastCopy = s;
          },
        },
      });
      if (disable) {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...a) {
          return type.startsWith('webgl') ? null : get.call(this, type, ...a);
        };
      }
    }, disabled);
    await p.route('**/*', (route) => {
      const url = route.request().url();
      if (local && url.startsWith('file:')) return route.continue();
      if (!local && url.startsWith(base)) {
        let name = new URL(url).pathname.slice('/tavlei-fx/'.length);
        if (name.endsWith('/')) name += 'index.html';
        if (/^(preview|guides\/footfalls)\/[a-zA-Z0-9_./-]+$/.test(name) && !name.includes('..')) {
          const file = resolve('out', name);
          if (existsSync(file)) return route.fulfill({ path: file });
          if (record && name.endsWith('/cover.jpg')) return route.fulfill({ status: 204 });
        }
      }
      errors.push('Unexpected resource ' + url.slice(0, 130));
      return route.abort();
    });
    await p.goto((local ? offline : online) + '?ground=snow&paused=1');
    await p.waitForFunction(() => document.querySelector('#waiting').hidden);
    assert.deepEqual(errors, []);
    return p;
  }
  try {
    if (record) {
      const p = await visit(false);
      await p.setViewportSize({ width: 1200, height: 630 });
      await p.addStyleTag({
        content:
          '.field{position:fixed;inset:0;z-index:9;width:100%;height:100%;border-radius:0}#measure{display:none}',
      });
      await p.waitForFunction(() => document.querySelector('canvas').width === 1200);
      await p.evaluate(() => document.querySelector('[data-ground="snow"]').click());
      await p.locator('#pause:enabled').waitFor();
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.screenshot({ path: 'docs/media/footfalls.jpg', quality: 93 });
      console.log('Captured 1200 x 630 gameplay cover.');
      return;
    }
    for (const local of offline ? [false, true] : [false]) {
      const p = await visit(local);
      const canvas = p.locator('canvas');
      const value = async (name) => Number(await canvas.getAttribute('data-' + name));
      const ready = async () => {
        await p.locator('#pause:enabled').waitFor();
        assert.ok((await value('active')) > 0);
        assert.deepEqual(errors, []);
      };
      await ready();
      assert.equal(await p.innerText('#pause'), 'Play');
      const renders = new Set();
      for (const id of surfaces) {
        await p.click('[data-ground="' + id + '"]');
        await ready();
        assert.equal(
          new URL(await p.locator('#study').evaluate((el) => el.href)).searchParams.get('fx'),
          slug(id),
        );
        const before = await value('contacts');
        renders.add(await canvas.evaluate((c) => c.toDataURL().slice(0, 20000)));
        await p.click('#step');
        assert.equal(await value('contacts'), before + 1);
      }
      assert.equal(renders.size, surfaces.length);
      await p.evaluate(() => {
        for (const name of ['fox', 'mud', 'snow', 'hoof', 'fox'])
          document.querySelector('[data-ground="' + name + '"]').click();
      });
      await ready();
      assert.equal(await p.getAttribute('[data-ground=fox]', 'aria-pressed'), 'true');
      await p.click('#run');
      for (const cm of [36, 90, 56]) {
        await p.locator('#length').evaluate((el, v) => {
          el.value = String(v);
          el.dispatchEvent(new Event('input'));
        }, cm);
        assert.equal(await p.innerText('#cm'), cm + ' cm');
        const n = await value('contacts');
        await p.click('#step');
        assert.equal(await value('contacts'), n + 1);
      }
      await p.click('#share');
      const link = new URL(await p.evaluate(() => window.lastCopy));
      assert.equal(
        link.href,
        'https://tavlei.github.io/tavlei-fx/guides/footfalls/?ground=fox&cm=56&pace=run&paused=1',
      );
      await p.click('#pause');
      const first = await value('contacts');
      await p.waitForFunction(
        (n) => Number(document.querySelector('canvas').dataset.contacts) > n + 1,
        first,
      );
      await p.click('#pause');
      const paused = await value('contacts');
      await p.waitForTimeout(310);
      assert.equal(await value('contacts'), paused);
      const box = await canvas.boundingBox();
      await p.mouse.move(box.x + 45, box.y + box.height * 0.55);
      await p.mouse.down();
      await p.mouse.move(box.x + box.width - 45, box.y + box.height * 0.45, { steps: 16 });
      await p.mouse.up();
      assert.equal(await canvas.getAttribute('data-mode'), 'draw');
      assert.ok((await value('contacts')) >= 4);
      const drawn = await value('contacts');
      await p.touchscreen.tap(box.x + 120, box.y + 90);
      await p.waitForFunction(
        (n) => Number(document.querySelector('canvas').dataset.contacts) === n + 1,
        drawn,
      );
      assert.equal(await p.innerText('#pause'), 'Restart');
      await p.click('#step');
      assert.equal(await canvas.getAttribute('data-mode'), 'demo');
      await p.click('#brief summary');
      await p.click('#copy-task');
      assert.match(await p.evaluate(() => window.lastCopy), /movement\/fox_print\/toon.*56 cm/);
      await p.click('#unity');
      await p.click('#copy-task');
      assert.match(await p.evaluate(() => window.lastCopy), /FxIds\.Movement\.Footstep/);
      await p.click('#copy');
      assert.equal(
        await p.evaluate(() => window.lastCopy),
        readFileSync('examples/footfalls/FootContact.cs', 'utf8').trim(),
      );
      await p.click('#three');
      await p.click('#copy');
      assert.equal(
        await p.evaluate(() => window.lastCopy),
        readFileSync('examples/footfalls/contact.mjs', 'utf8').trim(),
      );
      await p.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', { value: undefined });
      });
      await p.click('#share');
      assert.match(await p.inputValue('#link'), /ground=fox&cm=56/);
      await p.click('#copy');
      assert.match(await p.evaluate(() => getSelection().toString()), /export function land/);
      for (const width of [320, 375, 540, 720, 781, 944, 1140, 1650]) {
        await p.setViewportSize({ width, height: 800 });
        assert.ok(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          'overflow at ' + width,
        );
      }
      assert.deepEqual(errors, []);
      await p.close();
      const fallback = await visit(local, true);
      await fallback.waitForFunction(() => document.querySelector('#still').naturalWidth > 0);
      assert.equal(await fallback.isVisible('#still'), true);
      assert.equal(await fallback.isEnabled('#pause'), false);
      await fallback.click('#unity');
      assert.ok(await fallback.isVisible('#csharp'));
      await fallback.close();
      assert.deepEqual(errors, []);
      console.log(
        engine.name(),
        local ? 'offline' : 'hosted',
        'four terrains, tap, drag, pause, step, slider, share, both snippets, 8 widths and no WebGL passed',
      );
    }
  } finally {
    await browser.close();
  }
}
try {
  await check(chromium);
  if (!record) await check(webkit);
} finally {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
}
