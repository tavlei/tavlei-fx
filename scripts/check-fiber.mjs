// From repo root after npm run fiber:starter -- out/rune, then npm install and npm run build inside it.
// Serve from a subdirectory like GitHub Pages, including the package texture.
import { seals, shortestPlan } from '../examples/fiber/puzzles.mjs';
import { spells, spellKeys } from '../examples/fiber/spells.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const folder = process.argv[2] ?? 'out/rune/dist';
const base = 'https://test.invalid/tavlei-fx/fiber/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 820, height: 626 } });
  const failed = [];
  let texture = false;
  page.on('pageerror', (e) => failed.push(e.message));
  page.on('console', (e) => {
    if (e.type() === 'error') failed.push(e.text().slice(0, 180));
  });
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    const name = url.split('?')[0].slice(base.length) || 'index.html';
    if (!url.startsWith(base) || !/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(html|css|js|png)$/.test(name)) {
      failed.push(url);
      return route.abort();
    }
    if (name.endsWith('/frost_flake.png')) texture = true;
    return route.fulfill({ path: join(folder, name) });
  });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(text) {
          window.copied = text;
        },
      },
    }),
  );
  await page.goto(base);
  const score = page.getByRole('progressbar');
  await page.getByText(/Match the rune/).waitFor();
  assert.equal(await score.getAttribute('aria-valuenow'), '0');
  await page.setViewportSize({ width: 944, height: 531 });
  await page.getByRole('button', { name: 'View spell code' }).click();
  const guide = page.getByRole('dialog');
  await guide.waitFor();
  assert.ok(await guide.getByRole('link', { name: 'React starter ZIP' }).isVisible());
  await page.setViewportSize({ width: 820, height: 626 });
  await page.keyboard.press('1');
  await page.keyboard.press('z');
  await page.waitForTimeout(640);
  assert.equal(await score.getAttribute('aria-valuenow'), '0');
  for (const [name, id] of [
    ['Ember', 'projectile/lob'],
    ['Frost', 'projectile/shuriken'],
    ['Volt', 'projectile/bolt'],
  ]) {
    await guide.getByRole('button', { name }).click();
    await guide.getByRole('button', { name: 'three.js' }).click();
    assert.ok((await guide.locator('code').textContent()).includes(id + ':'));
    await guide.getByRole('button', { name: 'Unity C#' }).click();
    const snippet = await guide.locator('code').textContent();
    assert.ok(snippet.includes('Fx.Play("' + id + '"') && snippet.includes('hit.Position'));
    await guide.getByRole('button', { name: 'Copy code' }).click();
    assert.equal(await page.evaluate(() => window.copied), snippet);
    await guide.getByRole('button', { name: 'Copy task for agent' }).click();
    assert.ok((await page.evaluate(() => window.copied)).includes(snippet));
    const flight = new URL(await guide.locator('.refs a').first().getAttribute('href'));
    assert.equal(flight.searchParams.get('engine'), 'unity');
    assert.ok(flight.searchParams.get('fx').startsWith(id + ':'));
  }
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('blocked'));
  });
  await guide.getByRole('button', { name: 'Copy code' }).click();
  assert.equal(await guide.locator('textarea').inputValue(), await guide.locator('code').textContent());
  await page.keyboard.press('Escape');
  await guide.waitFor({ state: 'hidden' });
  assert.ok(
    await page
      .locator('a')
      .evaluateAll((links) => links.every((l) => l.target === '_blank' && l.rel.includes('noopener'))),
  );
  for (const [i, key] of spellKeys.entries()) {
    assert.equal(await page.locator('.spells button').nth(i).getAttribute('aria-keyshortcuts'), i + 1 + ' ' + key);
  }
  const selector = page.locator('header select');
  await selector.focus();
  await page.keyboard.press('z');
  await selector.blur();
  await page.evaluate(() => {
    for (const ignore of [{repeat:true},{metaKey:true},{isComposing:true}]) {
      window.dispatchEvent(new KeyboardEvent('keydown', {key:'z',code:'KeyZ', ...ignore}));
    }
  });
  await page.waitForTimeout(680);
  assert.equal(await score.getAttribute('aria-valuenow'), '0');
  await page.keyboard.press('2');
  await page.getByText(/Blocked\. Try/).waitFor();
  assert.equal(await score.getAttribute('aria-valuenow'), '0');
  for (let i = 0; i < 9; i++) {
    const spell = await page.locator('.controls strong').textContent();
    if (i < 3) await page.keyboard.press(spellKeys[spells.findIndex((item) => item.name === spell)].toLowerCase());
    else await page.getByRole('button', { name: 'Cast ' + spell }).click();
    await page.waitForFunction(
      (value) => document.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow') === value,
      String(i + 1),
    );
  }
  assert.match(await page.getByRole('status').innerText(), /1 blocked/);
  await page.getByRole('button', { name: 'Use these spells' }).click();
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [820, 395],
    [944, 531],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    assert.ok(
      await guide.evaluate((el) => el.scrollWidth <= el.clientWidth && el.offsetHeight <= innerHeight),
      'Dialog overflow at ' + width,
    );
    if (process.env.VISUAL) await page.screenshot({ path: 'out/spell-code-' + width + '.jpg', quality: 82 });
  }
  await guide.getByRole('button', { name: 'Close spell guide' }).click();
  await page.getByRole('button', { name: 'Play again' }).click();
  assert.equal(await score.getAttribute('aria-valuenow'), '0');
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [820, 395],
    [944, 531],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    assert.equal(await page.getByRole('button', { name: 'View spell code' }).count(), 1);
    assert.ok(
      await page.evaluate(() => {
        const boxes = [
          ...document.querySelectorAll(
            'header a, header button, .score, .spells button, footer a, footer button',
          ),
        ]
          .map((el) => el.getBoundingClientRect())
          .filter((b) => b.width && b.height);
        return boxes.every(
          (b, i) =>
            b.top >= 0 &&
            b.bottom <= innerHeight &&
            b.left >= 0 &&
            b.right <= innerWidth &&
            boxes
              .slice(0, i)
              .every((o) => o.left >= b.right || o.top >= b.bottom || o.right <= b.left || o.bottom <= b.top),
        );
      }),
      'controls overlap at ' + width + 'x' + height,
    );
  }
  // A fresh mount should retain the best time and use just one canvas.
  await page.reload();
  await page.getByText(/Best .* s/).waitFor();
  const count = await page.locator('canvas').count();
  assert.equal(count, 1);
  assert.ok(texture);
  assert.deepEqual(failed, []);
  // One move can trigger three independent flights. The label must advance
  // exactly once, and the shortest plan must also work through the UI.
  const btn = (name) => page.getByRole('button', { name, exact: true });
  const castCount = (n) =>
    page.waitForFunction((want) => document.querySelector('.stats b')?.textContent === String(want), n);
  const map = page.locator('dialog.map');
  await btn('12 puzzles').click();
  assert.equal(new URL(page.url()).searchParams.get('seal'), '1');
  await btn('View spell code').click();
  const multi = guide.getByRole('checkbox', { name: 'Hit multiple targets' });
  assert.ok(await multi.isChecked());
  assert.match(await guide.locator('code').textContent(), /for \(const target of targets\)/);
  await btn('Unity C#').click();
  assert.match(await guide.locator('code').textContent(), /foreach \(Transform target in targets\)/);
  await multi.uncheck();
  assert.doesNotMatch(await guide.locator('code').textContent(), /onAllHits/);
  await btn('Close spell guide').click();
  await btn('Hint').click();
  assert.match(await page.getByRole('status').textContent(), /Try Ember/);
  assert.ok(await btn('Cast Volt').isDisabled());
  await btn('Cast Ember').click();
  await castCount(1);
  assert.match(await page.getByRole('status').textContent(), /Double hit/);
  await btn('Undo').click();
  await castCount(0);
  await btn('Choose a seal').click();
  await map.waitFor();
  await page.keyboard.press('1');
  await page.keyboard.press('z');
  await page.waitForTimeout(750);
  await castCount(0);
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [480, 320],
    [568, 320],
    [820, 395],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    assert.ok(await map.evaluate((el) => el.scrollWidth <= el.clientWidth && el.offsetHeight <= innerHeight));
  }
  await map.locator('.levels button').nth(11).click();
  assert.equal(new URL(page.url()).searchParams.get('seal'), '12');
  await page.reload();
  await btn('Choose a seal').waitFor();
  assert.match(await btn('Choose a seal').textContent(), /Seal 12/);
  await btn('Choose a seal').click();
  await map.locator('.levels button').first().click();
  for (const [level, rows] of seals.entries()) {
    const solution = shortestPlan(rows);
    if (level === 2 && !process.env.FULL_SEALS) break;
    await page.setViewportSize(level % 2 ? { width: 390, height: 844 } : { width: 820, height: 440 });
    assert.equal(new URL(page.url()).searchParams.get('seal'), String(level + 1));
    for (const [move, index] of solution.entries()) {
      if (move % 3 === 1) await page.keyboard.press(String(index + 1));
      else if (move % 3 === 2) await page.keyboard.press(spellKeys[index].toLowerCase());
      else await btn('Cast ' + spells[index].name).click();
      await castCount(move + 1);
    }
    await page.getByText('Perfect!', { exact: true }).waitFor();
    assert.equal(await page.locator('.stats b').last().textContent(), String(solution.length));
    if (level === seals.length - 1) break;
    await btn('Next seal').click();
  }
  await page.reload();
  await btn('Choose a seal').click();
  assert.equal(
    await map.locator('button[data-gold=true]').count(),
    process.env.FULL_SEALS ? seals.length : 2,
  );
  await btn('Close seal map').click();
  await btn('Sprint').click();
  assert.equal(new URL(page.url()).searchParams.has('seal'), false);
  await page.getByText(/Best .* s/).waitFor();
  assert.deepEqual(failed, []);
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args);
    };
  });
  await page.reload();
  await page.getByRole('alert').waitFor();
  assert.equal(await page.locator('canvas').count(), 0);
  assert.equal(await page.locator('.get').count(), 1);
  console.log(
    'Rune Break: paired JS and C# examples, clipboard fallback, blocked cast, nine hits, seal selection, puzzle solutions, undo, texture, replay, six sizes, reduced motion, storage and WebGL fallback passed.',
  );
} finally {
  await browser.close();
}
