// Run after writeHome() with the game capture in docs/media/gameplay.
// Serve only the press files in the build. Video seeking needs HTTP Range.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chromium, webkit } from 'playwright';
import { gameEvent } from './game-events.mjs';

const root = 'out/arena-pages/';
const folder = root + 'press/';
const prefix = '/tavlei-fx/press/';
const files = [
  'index.html',
  'press.css',
  'press.js',
  'mark.svg',
  'Tavlei-FX-Gameplay.mp4',
  'Gameplay.vtt',
  'Gameplay.ru.vtt',
  'Gameplay.ja.vtt',
  'Gameplay.zh.vtt',
  'landing.jpg',
  'missile.jpg',
  'wings.jpg',
  'poster.jpg',
];
const mime = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  vtt: 'text/vtt',
  jpg: 'image/jpeg',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
};
const items = new Map(files.map((f) => [prefix + f, readFileSync(folder + f)]));
const { variants } = JSON.parse(readFileSync(root + 'home/effects.json'));
assert.ok(readFileSync(root + 'index.html', 'utf8').includes('href="press/"'));
let bytesSent = 0;
const server = createServer((req, res) => {
  let path = req.url.split('?')[0];
  if (path === prefix) path += 'index.html';
  const bytes = items.get(path);
  if (!bytes) return res.writeHead(404).end();
  const media = path.endsWith('.mp4');
  const headers = {
    'content-type': mime[path.split('.').pop()],
    'accept-ranges': 'bytes',
    'cache-control': 'no-store',
  };
  const span = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  const start = span ? Number(span[1]) : 0;
  const end = span?.[2] ? Math.min(Number(span[2]), bytes.length - 1) : bytes.length - 1;
  if (start > end) return res.writeHead(416).end();
  if (span) headers['content-range'] = 'bytes ' + start + '-' + end + '/' + bytes.length;
  headers['content-length'] = end - start + 1;
  res.writeHead(span ? 206 : 200, headers);
  if (media) bytesSent += end - start + 1;
  res.end(bytes.subarray(start, end + 1));
});
await new Promise((resolve, reject) => server.on('error', reject).listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + prefix;
const issues = [];
async function check(engine) {
  const browser = await engine.launch(engine === webkit ? {} : { args: ['--mute-audio'] });
  try {
    const page = await browser.newPage({
      locale: 'ja-JP',
      acceptDownloads: true,
      hasTouch: true,
      viewport: { width: 1392, height: 900 },
    });
    page.setDefaultTimeout(10000);
    page.on('pageerror', (err) => issues.push(err.message));
    page.on('request', (r) => {
      // WebKit may materialize a same-origin download as a blob URL.
      if (new URL(r.url()).origin !== new URL(url).origin) issues.push('External request ' + r.url());
    });
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (text) => (window.copied = text) },
        configurable: true,
      }),
    );
    bytesSent = 0;
    await page.goto(url);
    assert.equal(await page.inputValue('#language'), 'ja');
    assert.equal(await page.locator('video').evaluate((v) => v.paused), true);
    assert.equal(bytesSent, 0, 'The video loaded before an explicit play request.');
    assert.doesNotMatch(await page.content(), /\{\{(count|release)\}\}/);
    for (const lang of ['ja', 'en', 'zh', 'ru']) {
      await page.selectOption('#language', lang);
      assert.equal(await page.getAttribute('html', 'lang'), lang);
      const captions = lang === 'en' ? 'Gameplay.vtt' : 'Gameplay.' + lang + '.vtt';
      assert.equal(await page.getAttribute('.specs a', 'href'), captions);
      assert.equal(await page.getAttribute('track[srclang=' + lang + ']', 'src'), captions);
      assert.equal(await page.locator('h1 br').count(), 1);
      assert.doesNotMatch(await page.textContent('#title'), /undefined/);
      assert.equal((await page.textContent('.download')).includes('Download'), lang === 'en');
      const text = await page.locator('#text p:visible').innerText();
      assert.ok(text.includes('Tavlei FX') && text.includes('Unity') && text.includes('three.js'));
      assert.equal(await page.locator('#text p:visible').getAttribute('lang'), lang);
      await page.click('#copy');
      assert.equal(await page.evaluate(() => window.copied), text);
    }
    await page.evaluate(
      () =>
        (navigator.clipboard.writeText = async () => {
          throw Error('denied');
        }),
    );
    await page.click('#copy');
    assert.equal(
      await page.evaluate(() => window.getSelection().toString()),
      await page.locator('#text p:visible').innerText(),
    );
    await page.reload();
    assert.equal(await page.inputValue('#language'), 'ru');
    const events = ['landing', 'flight', 'launch'];
    const links = await page.locator('.actions a').evaluateAll((a) => a.map((x) => x.href));
    assert.equal(links.length, events.length);
    for (const [i, href] of links.entries()) {
      const parsed = new URL(href);
      assert.equal(parsed.pathname, '/tavlei-fx/');
      const q = parsed.searchParams;
      const [id, element] = q.get('fx').split(':');
      const row = variants.find((r) => r.id === id && r.style === q.get('style'));
      assert.ok(row.elements.includes(element));
      assert.equal(gameEvent(row, q.get('event'))?.key, events[i]);
      if (i === 2) assert.equal(row.homing, true);
    }
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((img) => {
          img.loading = 'eager';
          return img.decode();
        }),
      );
    });
    assert.equal(await page.locator('.still img').count(), 3);
    assert.ok(
      await page
        .locator('.still img')
        .evaluateAll((nodes) => nodes.every((n) => n.naturalWidth === 1620 && n.naturalHeight === 1068)),
    );
    for (const w of [320, 375, 430, 700, 731, 815, 960, 1240, 1440]) {
      await page.setViewportSize({ width: w, height: 850 });
      await page.evaluate(() => scrollTo(0, 0));
      const fits = await page.evaluate(() => {
        const nodes = Array.from(document.querySelectorAll('a,button,select,video'));
        return (
          document.documentElement.scrollWidth <= innerWidth &&
          nodes.every((n) => {
            const r = n.getBoundingClientRect();
            return !r.width || (r.left >= -1 && r.right <= innerWidth + 1);
          })
        );
      });
      assert.ok(fits, 'Press layout at ' + w);
      if (process.env.VISUAL && [320, 375, 815, 1240].includes(w))
        await page.screenshot({ path: 'out/press-' + w + '.jpg', fullPage: true, quality: 86 });
    }
    if (await page.evaluate(() => Boolean(document.querySelector('video').canPlayType('video/mp4')))) {
      for (const t of [10, 0, 5]) {
        await page.locator('[data-at="' + t + '"]').tap();
        await page.waitForFunction((t) => {
          const v = document.querySelector('video');
          return (
            !v.paused &&
            v.currentTime >= t &&
            v.currentTime < t + 4 &&
            Math.abs(v.duration - 15) < 0.1 &&
            v.muted
          );
        }, t);
        await page.locator('[data-at="' + t + '"][aria-current=true]').waitFor();
      }
      await page.evaluate(() => (document.querySelector('track[srclang=en]').track.mode = 'showing'));
      for (const code of ['ja', 'zh', 'en', 'ru']) {
        await page.selectOption('#language', code);
        await page.waitForFunction((code) => {
          const tracks = [...document.querySelectorAll('track')].filter((t) => t.track.mode === 'showing');
          return tracks.length === 1 && tracks[0].srclang === code && tracks[0].track.cues?.length === 4;
        }, code);
        const cues = await page.evaluate((code) => {
          const t = document.querySelector('track[srclang=' + code + ']');
          return Array.from(t.track.cues, (c) => [c.startTime, c.endTime, c.text]);
        }, code);
        assert.deepEqual(
          cues.map((c) => c.slice(0, 2)),
          [
            [0, 5],
            [5, 9.06],
            [9.06, 10],
            [10, 15],
          ],
        );
        assert.match(cues[0][2], { en: /mage/, ru: /Маг/, ja: /魔法使い/, zh: /法师/ }[code]);
      }
      await page.evaluate(() => document.querySelector('video').pause());
      console.log(engine.name(), 'chapter playback and four caption tracks passed');
    } else assert.equal(await page.locator('#video-error').isVisible(), true);
    for (const selector of ['.download', '.still', '.specs a', '[download="Tavlei-FX.svg"]']) {
      const a = page.locator(selector).first();
      const file = await a.getAttribute('href');
      const [download] = await Promise.all([page.waitForEvent('download'), a.click()]);
      assert.ok(readFileSync(await download.path()).equals(items.get(prefix + file)), file);
    }
    assert.deepEqual(issues, []);
    console.log(
      engine.name(),
      'press copy, fallback, four languages, nine widths, links, media downloads passed',
    );
  } finally {
    await browser.close();
  }
}
try {
  await check(chromium);
  await check(webkit);
} finally {
  server.close();
}
