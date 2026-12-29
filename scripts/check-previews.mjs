// After npm run previews from the repository root. Visit every card under a subpath.
import { hasModel, pairFor } from '../examples/previews/landmarks.mjs';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root = process.argv[2] ?? 'out/preview';
const rows = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'));
const base = 'https://example.invalid/tavlei-fx/preview/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 820 }, reducedMotion: 'reduce' });
  const issues = [];
  page.setDefaultTimeout(9500);
  page.on('pageerror', (error) => issues.push(String(error)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(msg.text().slice(0, 180));
  });
  const index = Promise.withResolvers();
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.slice(new URL(base).pathname.length) || 'index.html';
    if (!url.href.startsWith(base) || !/^[a-zA-Z0-9._/-]+$/.test(path) || path.includes('..')) {
      issues.push(url.href);
      return route.abort();
    }
    if (path === 'index.json') await index.promise;
    return route.fulfill({ path: join(root, path) });
  });
  await page.goto(base + '?fx=unknown', { waitUntil: 'domcontentloaded' });
  try {
    assert.equal(await page.locator('#play').isVisible(), false);
    for (const id of ['share', 'embed', 'download']) {
      assert.equal(await page.locator('#' + id).isDisabled(), true, id + ' before first selection');
    }
  } finally {
    index.resolve();
  }
  const cards = page.locator('#cards button');
  await page.locator('#play').waitFor();
  for (const id of ['share', 'embed', 'download']) {
    assert.equal(await page.locator('#' + id).isEnabled(), true, id + ' after first selection');
  }
  assert.equal(await cards.count(), rows.length);
  if (rows.length > 80) {
    // Unknown keys open the default effect. On a large index its tile can
    // start far enough down the list to leave the first image unloaded.
    await page.waitForFunction(
      () => document.querySelector('#cards [aria-current="true"] img')?.naturalWidth > 0,
    );
    assert.ok((await page.locator('#cards img[src]').count()) < 40, 'Limit initial requests to nearby cards');
  }
  const framed = await cards.evaluateAll((cards) =>
    cards.map((card) => {
      const thumb = card.querySelector('picture img');
      return thumb && getComputedStyle(thumb.parentElement).overflow === 'hidden' && !!thumb.style.transform;
    }),
  );
  for (const [i, row] of rows.entries()) {
    assert.ok(framed[i], 'No framing for ' + row.slug);
    assert.equal(row.crop.length, 3);
    const [zoom, x, y] = row.crop;
    assert.ok(zoom >= 1 && zoom <= 3.25 && Math.abs(x) <= 50 && Math.abs(y) <= 50, row.slug);
  }
  assert.equal(await page.locator('#play').textContent(), 'Play');
  for (const row of rows) {
    const button = page.locator('button[data-study="' + row.slug + '"]');
    await button.scrollIntoViewIfNeeded();
    await page.waitForFunction((id) => {
      const image = document.querySelector('button[data-study="' + id + '"] img');
      return image?.getAttribute('src') === 'thumbs/' + id + '.png' && image.naturalWidth > 0;
    }, row.slug);
    await button.click();
    await page.locator('#play').waitFor();
    assert.equal(new URL(page.url()).searchParams.get('fx'), row.slug);
    assert.equal(await page.locator('#source').getAttribute('href'), row.source);
    assert.equal(await page.locator('#gif').getAttribute('href'), 'motion/' + row.slug + '.gif');
    const pair = pairFor(row);
    const mate = pair && rows.find((p) => p.slug === (pair.build === row.slug ? pair.break : pair.build));
    assert.equal(await page.locator('#building-clips').isVisible(), Boolean(mate));
    if (mate) {
      const first = pair.build === row.slug ? 'build' : 'break';
      const other = first === 'build' ? 'break' : 'build';
      assert.equal(await page.locator('#clip-' + first).getAttribute('aria-pressed'), 'true');
      await page.locator('#clip-' + other).click();
      await page.locator('#play').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('fx'), mate.slug);
      assert.equal(await page.locator('#clip-' + other).getAttribute('aria-pressed'), 'true');
      await page.locator('#clip-' + first).click();
      await page.locator('#play').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('fx'), row.slug);
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const sized = await page.locator('#scene').evaluate((canvas) => {
        const ratio = Math.min(window.devicePixelRatio, 2);
        return canvas.width === Math.floor(canvas.clientWidth * ratio) &&
          canvas.height === Math.floor(canvas.clientHeight * ratio);
      });
      assert.ok(sized, 'Drawing buffer matches the viewport after a paired switch');
    }
    const mix = new URL(await page.locator('#mixer').getAttribute('href'));
    const trail = page.locator('#footfalls');
    assert.equal(await trail.isVisible(), row.collection === 'Footfalls');
    if (row.collection === 'Footfalls') {
      const url = new URL(await trail.getAttribute('href'));
      assert.equal(url.pathname, '/tavlei-fx/guides/footfalls/');
      assert.equal(url.searchParams.get('ground'), row.variant.replace(/_print$/, ''));
    }
    assert.equal(mix.pathname, '/tavlei-fx/mix/');
    assert.equal(mix.searchParams.get('fx'), [row.slug, row.element, 0, 0, 0, 0].join(','));
    assert.equal(
      await page.locator('#review').getAttribute('href'),
      'https://github.com/tavlei/tavlei-fx/pull/' + row.pr,
    );
    assert.equal(await page.locator('#recording').isVisible(), false);
    const trigger = page.locator('#proc');
    assert.equal(await trigger.isVisible(), row.lifecycle === 'compound');
    if (row.lifecycle === 'compound') await trigger.click();
    await page.locator('#timeline').evaluate((n) => {
      for (const t of [0.85, 0.17]) {
        n.value = Number(n.max) * t;
        n.dispatchEvent(new Event('input'));
      }
    });
    assert.equal(await page.locator('#play').textContent(), 'Play');
    assert.deepEqual(issues, []);
  }
  const multiple = rows.find((r) => r.elements?.length > 1);
  if (multiple) {
    const selected = multiple.elements.find((x) => x !== multiple.element);
    const baseFx = base + '?fx=' + encodeURIComponent(multiple.slug);
    await page.goto(baseFx + '&element=unknown');
    await page.locator('#play').waitFor();
    assert.equal(page.url(), baseFx);
    assert.equal(await page.inputValue('#palette'), multiple.element);
    await page.selectOption('#palette', selected);
    await page.locator('#play').waitFor();
    assert.equal(new URL(page.url()).searchParams.get('element'), selected);
    await page.selectOption('#setting', 'duel');
    const mix = new URL(await page.locator('#mixer').getAttribute('href'));
    assert.equal(mix.searchParams.get('fx'), [multiple.slug, selected, 0, 0, 0, 0].join(','));
    assert.equal(mix.searchParams.get('stage'), 'duel');
    await page.selectOption('#setting', '');
    await page.reload();
    await page.locator('#play').waitFor();
    assert.equal(await page.inputValue('#palette'), selected);
    await page.click('#next');
    await page.locator('#play').waitFor();
    assert.equal(new URL(page.url()).searchParams.get('element'), null);
  }
  const group = rows.at(-1).collection;
  const inGroup = rows.filter((row) => row.collection === group);
  await page.goto(base + '?set=' + encodeURIComponent(group.toLowerCase()));
  await page.locator('#play').waitFor();
  assert.equal(await page.inputValue('#collection'), group);
  assert.equal(await page.locator('#cards button:visible').count(), inGroup.length);
  if (inGroup.length <= 12) {
    await page.waitForFunction(() =>
      [...document.querySelectorAll('#cards button:not([hidden]) img')].every((img) => img.naturalWidth > 0),
    );
  }
  const archive = page.locator('#collection-zip');
  const all = page.locator('#get-all details');
  assert.equal(await all.evaluate((el) => el.open), false);
  await all.locator('summary').click();
  const selected = await all.locator('a[data-set]').evaluateAll(
    (links, key) => links.find((a) => a.dataset.set === key)?.href, group,
  );
  assert.equal(await archive.isVisible(), !!selected);
  if (selected) assert.equal(await archive.getAttribute('href'), selected);
  await all.locator('summary').click();
  await page.locator('#next').click();
  await page.locator('#play').waitFor();
  const shared = new URL(page.url());
  assert.equal(shared.searchParams.get('set'), group);
  assert.ok(inGroup.some((row) => row.slug === shared.searchParams.get('fx')));
  await page.reload();
  await page.locator('#play').waitFor();
  assert.equal(page.url(), shared.href);
  await page.selectOption('#collection', '');
  assert.equal(new URL(page.url()).searchParams.has('set'), false);
  const translated = rows.find((row) => row.aliases?.some((name) => /[а-яё]/i.test(name)));
  if (translated) {
    const term = translated.aliases.find((name) => /[а-яё]/i.test(name));
    const previous = page.url();
    await page.locator('#search').fill(term.toUpperCase().replaceAll(' ', '  '));
    assert.ok(await page.locator('button[data-study="' + translated.slug + '"]').isVisible());
    assert.equal(page.url(), previous);
    await page.goto(base + '?lang=ru&fx=' + encodeURIComponent(translated.slug));
    await page.locator('#play').waitFor();
    assert.equal((await page.locator('#name').innerText()).toLowerCase(), term.toLowerCase());
    await page.click('#next');
    await page.locator('#play').waitFor();
    assert.equal(new URL(page.url()).searchParams.get('lang'), 'ru');
    const slug = new URL(page.url()).searchParams.get('fx');
    const position = await page.inputValue('#timeline');
    await page.click('#language');
    assert.ok(!new URL(page.url()).searchParams.has('lang'));
    assert.equal(new URL(page.url()).searchParams.get('fx'), slug);
    assert.equal(await page.inputValue('#timeline'), position);
    await page.click('#language');
    assert.equal(new URL(page.url()).searchParams.get('lang'), 'ru');
  }
  if (rows.some(hasModel)) {
    await page.goto(base + '?lang=ru&set=models');
    await page.locator('#play').waitFor();
    assert.equal(await page.inputValue('#collection'), 'Models');
    assert.equal(await page.locator('#cards button:visible').count(), rows.filter(hasModel).length);
    assert.ok(await page.locator('#model').isVisible());
    await page.click('#next');
    await page.locator('#play').waitFor();
    assert.equal(new URL(page.url()).searchParams.get('set'), 'Models');
    await page.reload();
    await page.locator('#play').waitFor();
    assert.equal(await page.inputValue('#collection'), 'Models');
  }
  await page.goto(base + '?set=NotACollection');
  await page.locator('#play').waitFor();
  assert.equal(await page.inputValue('#collection'), '');
  assert.equal(new URL(page.url()).searchParams.has('set'), false);
  await page.locator('#search').fill('does-not-exist');
  await page.locator('#clear').click();
  assert.equal(await page.locator('#cards button:visible').count(), rows.length);
  await page.locator('#day').click();
  assert.equal(await page.locator('#day').getAttribute('aria-pressed'), 'true');
  await page.locator('#restart').click();
  assert.equal(await page.locator('#play').textContent(), 'Pause');
  for (const [width, height] of [
    [320, 568],
    [393, 855],
    [896, 414],
    [1536, 864],
  ]) {
    await page.setViewportSize({ width, height });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args);
    };
  });
  const picked = rows[0].slug;
  await page.goto(base + '?fx=' + encodeURIComponent(picked));
  await page.locator('#recording').waitFor();
  assert.equal(await page.locator('#recording').getAttribute('src'), 'thumbs/' + picked + '.png');
  assert.equal(await page.locator('#playback').isVisible(), false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#next').click();
  assert.match(await page.locator('#recording').getAttribute('src'), /^motion\/.+\.gif$/);
  assert.deepEqual(issues, []);
  console.log(
    rows.length + ' interactive previews, subdirectory, controls, 4 viewports and fallback passed.',
  );
} finally {
  await browser.close();
}
