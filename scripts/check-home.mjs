// Run after node scripts/arena-pages.mjs, node scripts/build-embed.mjs
// and npm run catalog:pages. Optionally set PREVIEWS to a built gallery.
import { chromium } from 'playwright';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { effectCount } from './home.mjs';
import { resolve, sep } from 'node:path';

const home = 'https://example.test/tavlei-fx/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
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
    let rel = url.pathname.substring(new URL(home).pathname.length);
    if (!rel || rel.endsWith('/')) rel += 'index.html';
    if (rel.endsWith('.mp4')) clips.add(rel);
    const isThumb = rel.startsWith('preview/thumbs/');
    if (isThumb && !preview) {
      // The standalone arena build doesn't include the separate draft gallery.
      return route.fulfill({ path: 'examples/home/mark.svg', contentType: 'image/svg+xml' });
    }
    const [top, ...rest] = rel.split('/');
    const base =
      top === 'catalog'
        ? process.env.CATALOG || 'out/catalog'
        : top === 'embed'
          ? process.env.EMBED || 'out/embed'
          : isThumb
            ? preview
            : undefined;
    const dir = resolve(base || 'out/arena-pages');
    const path = resolve(dir, base ? rest.join('/') : rel);
    assert.ok(path.startsWith(dir + sep));
    await route.fulfill({ path });
  });
  await page.goto(home + (key.startsWith('?') ? key : key ? '?show=' + key : ''));
  await page.waitForSelector('#take-task:enabled');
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
        const links = Array.from(
          document.querySelectorAll('.hero .actions > *, #find button, .engine-bar button'),
        );
        return links.length === 7 && links.every((a) => a.getBoundingClientRect().height >= 44);
      }),
    );
    if (process.env.VISUAL) await page.screenshot({ path: 'out/home-' + width + '.png', fullPage: true });
  }
  assert.equal(await page.textContent('#selected-id'), 'vortex/black_hole:void');
  assert.equal(await page.textContent('#style-name'), 'Realistic');
  const viewer = page.frameLocator('#viewport iframe');
  await viewer.locator('#still').waitFor({ state: 'visible' });
  assert.ok(await viewer.locator('#still').evaluate((img) => img.naturalWidth > 0));
  assert.equal(await viewer.locator('canvas').isVisible(), false);
  for (const [i, id] of [
    'vortex/black_hole:void',
    'aura/wings:fire',
    'nova/ring:ice',
    'projectile/orb:fire',
  ].entries()) {
    await page.locator('[data-phrase]').nth(i).click();
    assert.equal(await page.textContent('#selected-id'), id);
    assert.equal(new URL(page.url()).searchParams.get('fx'), id);
  }
  // The copied task carries a selected hook and catalog names. Search and
  // campaign text cannot become an identifier, a task or a URL parameter.
  const landing = await visit('?fx=nova%2Fring%3Aice&style=toon&event=constructor#discard');
  assert.equal(await landing.inputValue('#trigger'), '');
  await landing.click('#take-link');
  assert.equal(await landing.evaluate(() => window.copied), home + '?fx=nova%2Fring%3Aice&style=toon');
  for (const phrase of [
    'Ice nova on landing private_words',
    'Ледяное кольцо при приземлении',
    '着地時に氷の輪',
    '落地时出现冰环',
  ]) {
    await landing.fill('#phrase', phrase);
    await landing.press('#phrase', 'Enter');
    assert.equal(await landing.inputValue('#trigger'), 'landing');
    assert.match(await landing.textContent('#call'), /at: landingPoint/);
    const task = await landing.textContent('#instructions');
    assert.match(task, /one burst per landing/);
    assert.doesNotMatch(task, /private_words|constructor/);
    assert.equal(new URL(landing.url()).searchParams.get('event'), 'landing');
    const detail = new URL(await landing.getAttribute('#detail', 'href'));
    assert.equal(detail.searchParams.get('event'), 'landing');
    assert.doesNotMatch(detail.href, /private_words/);
    assert.ok(!landing.url().includes('private_words'));
    assert.ok(
      !new URL(await landing.locator('#viewport iframe').evaluate((f) => f.src)).searchParams.has('event'),
    );
  }
  const [download] = await Promise.all([landing.waitForEvent('download'), landing.click('#get-module')]);
  assert.equal(download.suggestedFilename(), 'tavlei-nova-ring-toon-ice.mjs');
  const source = readFileSync(await download.path(), 'utf8');
  assert.match(source.slice(0, 1400), /at: landingPoint/);
  assert.doesNotMatch(source, /private_words|__TAVLEI_EFFECT__/);
  await landing.click('#copy-module-task');
  const localTask = await landing.evaluate(() => window.copied);
  assert.ok(localTask.includes(download.suggestedFilename()));
  assert.match(localTask, /await createFx/);
  assert.match(localTask, /landingPoint/);
  assert.match(localTask, /fx\.dispose\(\)/);
  const iframe = await landing.locator('#viewport iframe').elementHandle();
  const place = landing.locator('#place-model');
  assert.equal(await place.getAttribute('href'), 'place/?fx=nova%2Fring%2Ftoon&element=ice&event=landing');
  await landing.selectOption('#trigger', 'hit');
  assert.equal(await place.getAttribute('href'), 'place/?fx=nova%2Fring%2Ftoon&element=ice&event=hit');
  assert.equal(await landing.locator('#copy-module-task').count(), 0);
  assert.ok(await iframe.evaluate((el) => el.isConnected));
  await landing.click('[data-engine=unity]');
  assert.ok(await place.isHidden());
  assert.ok(await landing.locator('#get-module').isHidden());
  assert.match(await landing.textContent('#call'), /Fx.Play\("nova\/ring", hitPoint,/);
  await landing.click('#take-task');
  const taskForHit = await landing.evaluate(() => window.copied);
  assert.match(taskForHit, /confirmed hit/);
  assert.doesNotMatch(taskForHit, /landingPoint/);
  await landing.click('#take-link');
  const sharedEvent = await landing.evaluate(() => window.copied);
  const againWithHit = await visit(new URL(sharedEvent).search);
  assert.equal(await againWithHit.textContent('#instructions'), taskForHit);
  await againWithHit.close();
  await landing.selectOption('#trigger', '');
  assert.equal(new URL(landing.url()).searchParams.has('event'), false);
  assert.doesNotMatch(await landing.textContent('#call'), /hitPoint/);
  await landing.locator('[data-phrase]').nth(2).click();
  assert.equal(await landing.inputValue('#trigger'), 'landing');
  await landing.locator('[data-phrase]').nth(1).click();
  assert.equal(await landing.inputValue('#trigger'), '');
  await landing.selectOption('#trigger', 'flight');
  for (const width of [320, 360, 390, 425, 426, 475, 768, 959, 960, 982, 1024, 1366]) {
    await landing.setViewportSize({ width, height: 840 });
    const fits = await landing.evaluate(() => {
      const nodes = [...document.querySelectorAll('.engine-bar button,#trigger')];
      const boxes = nodes.map((n) => n.getBoundingClientRect());
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        boxes.every(
          (b, i) =>
            b.left >= 0 &&
            b.right <= innerWidth + 1 &&
            b.height >= 44 &&
            b.width >= 44 &&
            boxes.every(
              (o, j) =>
                i === j ||
                b.right <= o.left + 0.5 ||
                b.bottom <= o.top + 0.5 ||
                o.bottom <= b.top + 0.5 ||
                o.right <= b.left + 0.5,
            ),
        )
      );
    });
    assert.ok(fits, 'Event control layout at ' + width);
    if (process.env.VISUAL && [320, 390, 960, 1366].includes(width))
      await landing.locator('.use').screenshot({ path: 'out/event-' + width + '.png' });
  }
  await landing.selectOption('#variant', 'toon:fire');
  assert.equal(await landing.inputValue('#trigger'), 'flight');
  await landing.click('#take-code');
  assert.match(await landing.evaluate(() => window.copied), /handle.Stop/);
  await landing.close();
  const missile = await visit('?fx=projectile%2Fmissile%3Afire&style=toon&event=launch');
  for (const engine of ['three', 'unity']) {
    await missile.click('[data-engine=' + engine + ']');
    assert.match(await missile.textContent('#call'), /from: wand, to: target/);
    assert.match(await missile.textContent('#instructions'), /moving target/);
  }
  await missile.close();
  // A regular choice needs only the effect, style and engine.
  const custom = await visit('?fx=projectile%2Forb%3Afire&style=toon&engine=unity&private=do-not-copy#draft');
  assert.deepEqual((await custom.locator('#variant option').allTextContents()).sort(), [
    'Realistic · Lightning',
    'Toon · Fire',
    'Toon · Ice',
  ]);
  await custom.selectOption('#variant', 'toon:ice');
  assert.equal(await custom.textContent('#selected-id'), 'projectile/orb:ice');
  assert.match(await custom.textContent('#call'), /Fx.Play.*element: "ice".*style: "toon"/);
  assert.match(await custom.getAttribute('#viewport iframe', 'src'), /element=ice/);
  const iceStill = custom.frameLocator('#viewport iframe').locator('#still');
  await iceStill.waitFor({ state: 'visible' });
  await iceStill.evaluate((img) => img.decode());
  assert.ok(await iceStill.evaluate((img) => img.naturalWidth === 320 && img.src.endsWith('toon.ice.png')));
  assert.match(await custom.getAttribute('#detail', 'href'), /style=toon&element=ice&engine=unity/);
  const taskForIce = await custom.textContent('#instructions');
  await custom.click('#take-link');
  const iceUrl = await custom.evaluate(() => window.copied);
  assert.equal(iceUrl, home + '?fx=projectile%2Forb%3Aice&style=toon&engine=unity');
  await custom.selectOption('#variant', 'realistic:lightning');
  assert.equal(await custom.textContent('#style-name'), 'Realistic');
  await custom.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await custom.click('#take-link');
  assert.equal(
    await custom.inputValue('#manual-copy'),
    home + '?fx=projectile%2Forb%3Alightning&style=realistic&engine=unity',
  );
  await custom.close();
  const reopened = await visit(new URL(iceUrl).search);
  assert.equal(await reopened.textContent('#instructions'), taskForIce);
  assert.equal(await reopened.inputValue('#variant'), 'toon:ice');
  await reopened.close();
  for (const [q, id] of [
    ['Сделай взрыв бочки', 'explosion/barrel:fire'],
    ['Collect a gold coin', 'pickup/coin:neutral'],
    ['烟囱里飘出白烟', 'environment_loop/chimney_smoke:neutral'],
    ['浅瀬を走る', 'movement/wading:water'],
    ['вспышка выстрела', 'muzzle/gun:physical'],
    ['шар огня', 'projectile/orb:fire'],
    ['水花飞溅', 'splash/splash:water'],
    ['敵を凍らせる', 'status/freeze:ice'],
    ['氷の輪', 'nova/ring:ice'],
    ['冰盾', 'shield/bubble:ice'],
    ['status/burn:fire', 'status/burn:fire'],
    ['огненные крылья', 'aura/wings:fire'],
  ]) {
    await page.fill('#phrase', q);
    await page.press('#phrase', 'Enter');
    assert.equal(await page.textContent('#selected-id'), id);
    assert.ok((await page.textContent('#call')).includes(id));
    if (id.startsWith('status/'))
      assert.match(await page.textContent('#call'), /fx.status[\s\S]+handle.remove/);
    assert.ok(!page.url().includes(encodeURIComponent(q)) || q === id);
  }
  assert.equal(await page.locator('#matches button').count(), 0);
  assert.ok(!new URL(page.url()).searchParams.has('show'));
  await page.fill('#phrase', 'explosion');
  await page.press('#phrase', 'Enter');
  const effects = await page.locator('#matches button').allTextContents();
  assert.ok(effects.length > 1);
  assert.equal(new Set(effects.map((s) => s.split(' · ')[0])).size, effects.length);
  await page.locator('#matches button').nth(1).click();
  assert.equal(await page.locator('#matches button[aria-pressed=true]').count(), 1);
  assert.ok(effects[1].startsWith(await page.textContent('#selection')));
  await page.fill('#phrase', 'огненные крылья');
  await page.press('#phrase', 'Enter');
  await page.selectOption('#variant', 'realistic:fire');
  assert.equal(await page.textContent('#style-name'), 'Realistic');
  await page.click('[data-engine=three]');
  assert.match(await page.textContent('#call'), /fx\.loop\('aura\/wings:fire', target,/);
  assert.match(await page.textContent('#instructions'), /child Object3D/);
  await page.locator('#viewport iframe').evaluate((node) => (node.dataset.unchanged = 'yes'));
  await page.click('[data-engine=unity]');
  assert.equal(await page.getAttribute('#viewport iframe', 'data-unchanged'), 'yes');
  assert.match(await page.textContent('#call'), /Fx.Loop\("aura\/wings"[\s\S]+handle.Stop/);
  assert.match(await page.getAttribute('#detail', 'href'), /engine=unity/);
  for (const [button, target] of [
    ['#take-code', '#call'],
    ['#take-task', '#instructions'],
    ['#take-install', '#install'],
  ]) {
    await page.click(button);
    assert.equal(await page.evaluate(() => window.copied), await page.textContent(target));
  }
  const task = await page.textContent('#instructions');
  assert.match(task, /Unity 6 URP/);
  const shared = new URL(page.url()).search;
  const again = await visit(shared);
  assert.equal(await again.textContent('#instructions'), task);
  await again.close();
  const bad = 'zzzzzzqzx </script> <img src="x" onerror="zzqx(7)">';
  await page.fill('#phrase', bad);
  await page.press('#phrase', 'Enter');
  assert.match(await page.textContent('#result-message'), /No match/);
  assert.equal(await page.textContent('#instructions'), task);
  assert.equal(new URL(page.url()).search, shared);
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await page.click('#take-task');
  await page.locator('#manual-copy').waitFor({ state: 'visible' });
  assert.equal(await page.inputValue('#manual-copy'), task);
  await page.evaluate(() => {
    navigator.clipboard.writeText = (value) => {
      window.copied = value;
    };
  });
  await page.click('[data-engine=three]');
  assert.ok(await page.isHidden('#manual-copy'));
  await page.locator('.parts details summary').click();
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
  await live.evaluate(() => scrollTo(0, 0));
  await live.waitForFunction(() => document.querySelector('video').paused);
  await live.frameLocator('#viewport iframe').locator('canvas').waitFor({ state: 'visible', timeout: 15000 });
  assert.ok(await live.frameLocator('#viewport iframe').locator('#open').isHidden());
  await live.frameLocator('#viewport iframe').locator('#play').click();
  await live.frameLocator('#viewport iframe').locator('#play[data-paused]').waitFor();
  if (process.env.VISUAL) await live.screenshot({ path: 'out/demo-home.png' });
  assert.deepEqual(errors, []);
  console.log(
    'Passed multilingual search, gameplay triggers, both engine calls, clipboard fallback, WebGL, 8 clips, recipes, reduced motion, deep links and 7 widths',
  );
} finally {
  await browser.close();
}
