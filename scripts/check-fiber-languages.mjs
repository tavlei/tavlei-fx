// Pass a built starter directory. The tests stay on a local route.
import { chromium, webkit } from 'playwright';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { labels, languages, message } from '../examples/fiber/languages.mjs';

import { startDaily } from '../examples/fiber/daily.mjs';
import { shortestPlan } from '../examples/fiber/puzzles.mjs';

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

async function serve(p) {
  p.on('pageerror', (error) => errors.push(error.message));
  p.setDefaultTimeout(12000);
  await p.route('**/*', (route) => {
    const url = route.request().url(),
      file = url.slice(base.length).split('?')[0] || 'index.html';
    if (!url.startsWith(base) || !/^[\w./-]+$/.test(file) || file.includes('..')) return route.abort();
    return route.fulfill({ path: join(root, file.endsWith('/') ? file + 'index.html' : file) });
  });
}

async function checkIdleTab() {
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    locale: 'en-US',
    viewport: { width: 360, height: 780 },
  });
  try {
    await serve(page);
    await page.clock.install({ time: new Date('2026-12-28T23:56:00Z') });
    await page.goto(base + 'daily/');
    await page.locator('.mode').waitFor();
    const time = page.locator('time');
    const today = page.locator('.day-open');
    const move = page.locator('.stats b').first();
    const first = shortestPlan(startDaily('2026-12-28').rows)[0];
    await page.locator('.spells button').nth(first).click();
    await page.waitForFunction(() => document.querySelector('.stats b').textContent === '1');
    await page.locator('.spells button[aria-disabled=false]').first().waitFor();
    assert.equal(await time.getAttribute('datetime'), '2026-12-28');
    assert.equal(await today.count(), 0);
    await page.clock.fastForward(241000);
    await today.waitFor({ timeout: 3200 });
    assert.equal(await move.textContent(), '1');
    assert.equal(await time.getAttribute('datetime'), '2026-12-28');
    assert.match(await page.locator('.daily-pick').textContent(), /2026-12-29/);
    await today.click();
    assert.equal(await time.getAttribute('datetime'), '2026-12-29');
    assert.equal(await today.count(), 0);
    assert.equal(await move.textContent(), '0');
    // A backgrounded tab may miss the timeout. Restoring the page must
    // refresh the calendar even if the player makes no further moves.
    await page.clock.setSystemTime(new Date('2026-12-30T08:00:00Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    await today.waitFor({ timeout: 3200 });
    assert.equal(await time.getAttribute('datetime'), '2026-12-29');
    assert.match(await page.locator('.daily-pick').textContent(), /2026-12-30/);
  } finally {
    await page.close();
  }
}

try {
  await checkIdleTab();
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    locale: 'ja-JP',
    viewport: { width: 390, height: 844 },
  });
  await serve(p);
  await p.addInitScript(() => {
    if (new URL(location.href).searchParams.has('blocked')) return;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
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
  await p.setViewportSize({ width: 390, height: 844 });
  const day = '2026-12-28';
  await p.clock.setFixedTime(new Date(day + 'T23:59:00Z'));
  const earlier = await p.evaluate(() => localStorage.getItem('tavlei.runes.seals.v1'));
  await p.locator('.day-open').click();
  await motion.waitFor();
  assert.equal(new URL(p.url()).searchParams.get('daily'), day);
  assert.equal(await p.locator('time').getAttribute('datetime'), day);
  assert.equal(await p.locator('.stats b').nth(1).textContent(), '10');
  const playDay = async () => {
    const plan = shortestPlan(startDaily(day).rows);
    for (const [i, index] of plan.entries()) {
      await p.locator('.spells button').nth(index).click();
      await p.waitForFunction((n) => document.querySelector('.stats b').textContent === String(n), i + 1);
      if (i === 0) await p.clock.setFixedTime(new Date('2026-12-29T00:01:00Z'));
      assert.equal(await p.locator('time').getAttribute('datetime'), day);
    }
  };
  for (const code of Object.keys(languages)) {
    await change(code);
    await bounds(p, 'daily', code);
  }
  await playDay();
  assert.equal(await p.evaluate(() => localStorage.getItem('tavlei.runes.seals.v1')), earlier);
  for (const code of Object.keys(languages)) {
    const t = labels[code];
    await change(code);
    await bounds(p, 'daily result', code);
    await p.getByRole('button', { name: t.dailyShare, exact: true }).click();
    const share = p.locator('dialog[open]');
    const text = await share.locator('textarea').inputValue();
    await share.getByRole('button', { name: t.dailyCopy, exact: true }).click();
    assert.equal(await p.evaluate(() => window.lastCopy), text);
    const link = new URL(text.split('\n').at(-1));
    assert.equal(link.pathname, '/tavlei-fx/fiber/daily/');
    assert.equal(link.searchParams.get('daily'), day);
    assert.equal(link.searchParams.get('lang'), code);
    await share.locator('.close').click();
  }
  await p.goto(base + 'daily/?lang=ru');
  await motion.waitFor();
  assert.equal(await p.locator('time').getAttribute('datetime'), '2026-12-29');
  assert.equal(await p.locator('.stats b').count(), 2);
  await p.goto(base + 'daily/?daily=' + day + '&lang=ru');
  await motion.waitFor();
  assert.equal(await p.locator('.stats b').last().textContent(), '10');
  assert.equal(await p.locator('.stats b').count(), 3);
  await p.locator('.score h1 button').click();
  assert.equal(new URL(await map.locator('a').getAttribute('href')).searchParams.get('daily'), day);
  await map.locator('.daily-pick').click();
  assert.equal(await p.locator('time').getAttribute('datetime'), '2026-12-29');
  await motion.click();
  await p.reload();
  await p.getByRole('progressbar').waitFor();
  await p.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('denied');
      },
    });
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await p.goto(base + 'daily/?daily=' + day + '&lang=ja&blocked');
  await motion.waitFor();
  await playDay();
  await p.getByRole('button', { name: labels.ja.dailyShare, exact: true }).click();
  await p.getByRole('button', { name: labels.ja.dailyCopy, exact: true }).click();
  await p.getByText(labels.ja.manual, { exact: true }).waitFor();
  assert.ok(await p.locator('dialog[open] textarea').evaluate((e) => e.selectionEnd === e.value.length));
  assert.deepEqual(errors, []);
  console.log(
    engine.name(),
    Object.keys(languages).length,
    'languages ×',
    layouts.length,
    'sizes × 5 states, live switching, daily rollover, two full solves, sharing and code verified.',
  );
} finally {
  await browser.close();
}
