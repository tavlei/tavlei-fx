// Run after npm run html5 in the generated starter. Serve only the contents of that ZIP.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { chromium, webkit } from 'playwright';
import { unzipSync } from 'three/addons/libs/fflate.module.js';

const files = unzipSync(readFileSync(process.argv[2] ?? 'out/rune/Rune-Break-HTML5.zip'));
const names = Object.keys(files);
assert.ok(names.length <= 1000);
assert.ok(new Set(names.map((name) => name.toLowerCase())).size === names.length);
let total = 0;
for (const [name, bytes] of Object.entries(files)) {
  assert.ok(Buffer.byteLength(name) <= 240 && bytes.length < 200_000_000);
  assert.match(name, /^(?:[\w-]+\/)*[\w.-]+\.(?:js|css|html|md|txt|png)$/);
  assert.ok(bytes.length);
  total += bytes.length;
}
assert.ok(total < 500_000_000);
for (const name of ['index.html', 'daily/index.html', 'LICENSE.txt', 'licenses.md']) assert.ok(files[name]);
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png' };
const host = 'https://portal.invalid/rune-break';
const base = 'https://game.invalid/html/23456/';
const engines = process.argv.includes('--webkit') ? [webkit] : [chromium];
for (const engine of engines) {
  const browser = await engine.launch(
    engine === chromium ? { args: ['--mute-audio', '--enable-unsafe-swiftshader'] } : {},
  );
  try {
    for (const [width, height, path] of [
      [960, 540, 'index.html'],
      [390, 844, 'daily/index.html'],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        hasTouch: width < 500,
        locale: 'en-US',
        serviceWorkers: 'block',
        reducedMotion: 'reduce',
        permissions: [],
      });
      page.setDefaultTimeout(14000);
      const errors = [];
      const used = new Set();
      page.on('pageerror', (e) => errors.push(e.message));
      for (const type of ['popup', 'download', 'dialog']) page.on(type, () => errors.push(type));
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { value: undefined });
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new DOMException('Blocked', 'SecurityError');
          },
        });
        history.replaceState = () => {
          throw new DOMException('Blocked', 'SecurityError');
        };
      });
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url === host)
          return route.fulfill({
            contentType: 'text/html',
            body: `<!doctype html><style>body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style>
            <iframe sandbox="allow-scripts allow-same-origin" src="${base}${path}"></iframe>`,
          });
        const name = url.slice(base.length);
        if (!url.startsWith(base) || !Object.hasOwn(files, name)) {
          errors.push(url);
          return route.abort();
        }
        used.add(name);
        return route.fulfill({ contentType: mime[extname(name)], body: Buffer.from(files[name]) });
      });
      await page.goto(host);
      const frame = page.frameLocator('iframe');
      const ready = frame.locator('.spells button[aria-disabled="false"]').first();
      await ready.waitFor();
      assert.equal(await frame.locator('canvas').count(), 1);
      if (path.startsWith('daily/')) {
        await frame.locator('.score h1 button').tap();
        const day = new URL(await frame.locator('.map a').getAttribute('href'));
        assert.equal(day.pathname, '/tavlei-fx/fiber/daily/');
        await frame.locator('.map .close').tap();
        await ready.tap();
        await frame.locator('.stats b').first().filter({ hasText: /^1$/ }).waitFor();
      } else {
        assert.equal(await frame.locator('h1').textContent(), 'Rune Break');
        await frame.getByRole('button', { name: 'View spell code', exact: true }).click();
        const guide = frame.locator('.guide');
        await guide.getByRole('button', { name: 'Copy code', exact: true }).click();
        assert.equal(await guide.locator('textarea').inputValue(), await guide.locator('code').textContent());
        await guide.locator('.close').click();
        await ready.press('z');
        await frame.locator('[role=progressbar][aria-valuenow="1"]').waitFor();
      }
      await ready.waitFor();
      await frame.locator('header select').selectOption('ru');
      await frame.locator('html[lang="ru"]').waitFor();
      await frame.locator('.mode').click();
      await ready.waitFor();
      assert.equal(await frame.locator('.score.lock').count(), Number(path === 'index.html'));
      // The frost texture loads only when a cast needs it. Seal one starts with Ember then Frost.
      if (path.startsWith('daily/')) await frame.locator('.mode').click();
      for (const [i, spell] of ['z', 'x'].entries()) {
        await ready.press(spell);
        await frame
          .locator('.stats b')
          .first()
          .filter({ hasText: new RegExp('^' + (i + 1) + '$') })
          .waitFor();
      }
      await ready.waitFor();
      assert.equal(page.frames()[1].url(), base + path);
      assert.deepEqual(errors, []);
      assert.ok(used.has('assets/textures/toon/frost_flake.png'));
      console.log(engine.name(), width, height, path, used.size, 'local resources');
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
