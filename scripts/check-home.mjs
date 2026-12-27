// Run after node scripts/arena-pages.mjs. Optionally point PREVIEWS at a built gallery.
import { chromium } from 'playwright';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { effectCount } from './home.mjs';
import { resolve, sep } from 'node:path';

const home = 'https://example.test/tavlei-fx/';
const browser = await chromium.launch({ args: ['--mute-audio'] });
const errors = [];
const clips = new Set();
const preview = process.env.PREVIEWS;

async function visit(key = '', reduced = true) {
  const page = await browser.newPage({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  page.setDefaultTimeout(5000);
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(value) {
          window.copied = value;
        },
      },
    }),
  );
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    assert.ok(url.href.startsWith(home));
    const rel = url.pathname.substring(new URL(home).pathname.length) || 'index.html';
    if (rel.endsWith('.mp4')) clips.add(rel);
    const isThumb = rel.startsWith('preview/thumbs/');
    if (isThumb && !preview) {
      // The standalone arena build doesn't include the separate draft gallery.
      return route.fulfill({ path: 'examples/home/mark.svg', contentType: 'image/svg+xml' });
    }
    const dir = resolve(isThumb ? preview : 'out/arena-pages');
    const path = resolve(dir, isThumb ? rel.slice('preview/'.length) : rel);
    assert.ok(path.startsWith(dir + sep));
    await route.fulfill({ path });
  });
  await page.goto(home + (key ? '?show=' + key : ''));
  await page.waitForSelector('#rail button[aria-pressed=true]');
  return page;
}

try {
  const page = await visit('invalid');
  assert.ok((await page.title()).includes(String(effectCount())));
  assert.equal(await page.inputValue('#combo'), 'wings');
  assert.equal(await page.locator('#rail button').count(), 8);
  const sets = await page
    .locator('.strip a')
    .evaluateAll((links) =>
      links.map((link) => [link.textContent.trim(), link.href, link.querySelector('img').src]),
    );
  assert.equal(new Set(sets.map(([key]) => key)).size, 6);
  const studies = preview ? JSON.parse(readFileSync(resolve(preview, 'index.json'), 'utf8')) : null;
  for (const [name, dest, thumb] of sets) {
    const url = new URL(dest);
    assert.equal(url.pathname, '/tavlei-fx/preview/');
    assert.equal(url.searchParams.get('set'), name);
    const slug = url.searchParams.get('fx');
    assert.equal(thumb, home + 'preview/thumbs/' + slug + '.png');
    if (studies)
      assert.ok(
        studies.some((row) => row.collection === name && row.slug === slug),
        name,
      );
  }
  for (const width of [320, 390, 701, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 925 });
    await page.locator('footer').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.images].every((im) => im.complete && im.naturalWidth));
    await page.evaluate(() => scrollTo(0, 0));
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Overflow at ' + width,
    );
    assert.ok(
      await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('.heroLinks a'));
        return links.every((a) => a.getBoundingClientRect().height >= 44);
      }),
    );
    if (process.env.VISUAL) await page.screenshot({ path: 'out/home-' + width + '.png', fullPage: true });
  }
  const keys = ['wings', 'void', 'frost', 'inferno', 'gate', 'bloom', 'meteor', 'tempest'];
  for (const key of keys) {
    const arena = home + 'Tavlei-Arena.html?show=' + key;
    assert.equal(await page.inputValue('#combo'), key);
    for (const link of ['#open', '#test', '#enter'])
      assert.equal(await page.locator(link).evaluate((a) => a.href), arena);
    assert.ok((await page.getAttribute('#film', 'poster')).endsWith('/' + key + '.webp'));
    assert.equal(await page.getAttribute('#film', 'src'), null);
    assert.equal(await page.locator('#rail [aria-pressed=true]').textContent(), await page.innerText('#now'));
    assert.equal(await page.innerText('#layers'), (await page.locator('#parts li').count()) + ' layers');
    for (const path of await page.locator('#parts a').evaluateAll((links) => links.map((a) => a.href))) {
      const url = new URL(path);
      assert.ok(path.startsWith(home + 'catalog/en/effects/'));
      assert.ok(url.searchParams.has('style'));
    }
    assert.ok((await page.innerText('#command')).includes('-- ' + key + ' '));
    for (const id of ['command', 'prompt']) {
      await page.click('button[data-copy="' + id + '"]');
      assert.equal(await page.evaluate(() => window.copied), await page.textContent('#' + id));
      assert.equal(await page.innerText('#' + id + '-status'), 'Copied ' + id);
    }
    await page.click('#next');
    assert.equal(await page.innerText('#command-status'), '');
  }
  assert.equal(clips.size, 0);
  assert.equal(await page.inputValue('#combo'), 'wings');
  await page.click('#previous');
  assert.equal(await page.inputValue('#combo'), 'tempest');
  await page.locator('#rail button').first().press('ArrowRight');
  assert.equal(await page.inputValue('#combo'), 'void');
  await page.selectOption('#combo', 'frost');
  assert.equal(new URL(page.url()).searchParams.get('show'), 'frost');
  await page.close();
  const live = await visit('meteor', false);
  assert.equal(await live.inputValue('#combo'), 'meteor');
  for (let i = 0; i < 8; i++) {
    await live.locator('#rail button').nth(i).click();
    await live.waitForFunction((name) => {
      const film = document.querySelector('video');
      return film.currentSrc.endsWith(name + '.mp4') && !film.paused && film.currentTime > 0 && film.muted;
    }, keys[i]);
  }
  assert.equal(clips.size, 8);
  await live.click('#motion');
  await live.waitForFunction(() => document.querySelector('video').paused);
  await live.click('#previous');
  assert.equal(await live.getAttribute('#film', 'src'), null);
  await live.click('#motion');
  await live.waitForFunction(() => document.querySelector('video').currentTime > 0);
  await live.locator('footer').scrollIntoViewIfNeeded();
  await live.waitForFunction(() => document.querySelector('video').paused);
  assert.deepEqual(errors, []);
  console.log('Hosted opener passed for 8 clips, recipes, copying, reduced motion, deep links and 7 widths');
} finally {
  await browser.close();
}
