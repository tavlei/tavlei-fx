// Pass a built starter directory. The tests stay on a local route.
import { chromium, webkit } from 'playwright';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { labels, languages, message } from '../examples/fiber/languages.mjs';

const engine = process.argv.includes('--webkit') ? webkit : chromium;
const browser = await engine.launch(
  engine === webkit ? {} : { args: ['--mute-audio', '--enable-unsafe-swiftshader'] },
);
const root = process.argv[2] ?? 'out/rune/dist';
const base = 'https://example.invalid/tavlei-fx/fiber/';
const layouts = [
  [320, 568],
  [375, 812],
  [390, 844],
  [430, 932],
  [480, 320],
  [568, 320],
  [640, 360],
  [741, 460],
  [768, 540],
  [820, 395],
  [946, 580],
  [1024, 768],
  [1280, 720],
  [1366, 768],
];
const errors = [];

async function bounds(page, mode, lang) {
  for (const [width, height] of layouts) {
    await page.setViewportSize({ width, height });
    const bad = await page.evaluate(() => {
      const controls = [
        ...document.querySelectorAll(
          'header a,header button,header select,.score h1,.stats,.tools,.track,.controls p,.spells button,.won button,footer a,footer button',
        ),
      ]
        .map((el) => [el.textContent.slice(0, 17), el.getBoundingClientRect()])
        .filter(([, b]) => b.width && b.height);
      const problems = [];
      for (const [i, [s, b]] of controls.entries()) {
        if (b.top < -0.5 || b.bottom > innerHeight + 0.5 || b.left < -0.5 || b.right > innerWidth + 0.5)
          problems.push(s + ' outside');
        for (const [text, a] of controls.slice(0, i)) {
          if (
            a.left < b.right - 0.5 &&
            a.right > b.left + 0.5 &&
            a.top < b.bottom - 0.5 &&
            a.bottom > b.top + 0.5
          )
            problems.push(text + ' / ' + s);
        }
      }
      return problems;
    });
    if (bad.length) errors.push({ mode, lang, width, height, bad });
  }
}

try {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    locale: 'ja-JP',
    viewport: { width: 390, height: 844 },
  });
  p.on('pageerror', (error) => errors.push(error.message));
  p.setDefaultTimeout(12000);
  await p.route('**/*', (route) => {
    const url = route.request().url(),
      file = url.slice(base.length).split('?')[0] || 'index.html';
    if (!url.startsWith(base) || !/^[\w./-]+$/.test(file) || file.includes('..')) return route.abort();
    return route.fulfill({ path: join(root, file) });
  });
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (s) => {
          window.lastCopy = s;
        },
      },
    });
  });
  const lang = p.locator('header select');
  const motion = p.locator('.mode');
  const map = p.locator('.map');
  const target = p.locator('.spells button').first();
  const score = p.locator('.stats b').first();
  async function change(code) {
    await lang.selectOption(code);
    await p.waitForFunction((code) => document.documentElement.lang === code, code);
    assert.equal(new URL(p.url()).searchParams.get('lang'), code);
    assert.equal(await p.locator('canvas').count(), 1);
  }
  await p.goto(base + '?seal=1');
  await motion.waitFor();
  assert.equal(await lang.inputValue(), 'ja');
  await target.click();
  await p.waitForFunction(() => document.querySelector('.stats b')?.textContent === '1');
  const canvas = await p.locator('canvas').elementHandle();
  for (const code of Object.keys(languages)) {
    const t = labels[code];
    await change(code);
    assert.ok(await p.evaluate((c) => document.querySelector('canvas') === c, canvas));
    assert.equal(await score.textContent(), '1');
    assert.equal(await target.getAttribute('aria-label'), message(t.castButton, { spell: t.spellNames[0] }));
    assert.ok((await p.getByRole('status').textContent()).includes(t.double));
    await bounds(p, 'puzzle', code);
    await p.locator('.score h1 button').click();
    assert.equal(await map.locator('h2').textContent(), t.map);
    const href = new URL(await map.locator('a').evaluate((a) => a.href));
    assert.equal(href.searchParams.get('seal'), '1');
    assert.equal(href.searchParams.get('lang'), code);
    await map.locator('.close').click();
    await p.getByRole('button', { name: t.view, exact: true }).click();
    const guide = p.locator('dialog[open]');
    assert.equal(await guide.locator('h2').textContent(), t.heading);
    await guide.locator('.copy-row button').last().click();
    const copied = await p.evaluate(() => window.lastCopy);
    assert.ok(copied.includes(t.taskMany) && copied.includes('onAllHits') && copied.includes(t.check));
    await guide.locator('.close').click();
  }
  await p.reload();
  await motion.waitFor();
  assert.equal(await lang.inputValue(), 'ja');
  assert.equal(await score.textContent(), '0');
  for (const i of [0, 1, 2]) {
    await p.locator('.spells button').nth(i).click();
    await p.waitForFunction((n) => document.querySelector('.stats b').textContent === String(n), i + 1);
  }
  for (const code of Object.keys(languages)) {
    await change(code);
    assert.ok((await p.locator('[role=status]').textContent()).includes(labels[code].perfectWin));
    await bounds(p, 'cleared', code);
  }
  await motion.click();
  await p.getByRole('progressbar').waitFor();
  for (const code of Object.keys(languages)) {
    await change(code);
    await bounds(p, 'sprint', code);
  }
  assert.deepEqual(errors, []);
  console.log(
    engine.name(),
    Object.keys(languages).length,
    'languages ×',
    layouts.length,
    'sizes × 3 states, live switching, shared links and code verified.',
  );
} finally {
  await browser.close();
}
