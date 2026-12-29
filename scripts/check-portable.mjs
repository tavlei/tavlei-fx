// Exercise the distributed files, not the bundler's inputs. Test real file://
// loading without a server and the same bytes in a nested portal iframe.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import { assetsFor, assetMime } from './fx-assets.mjs';
import { skillFiles } from './pack-skill.mjs';

const file = process.argv[2] ?? 'out/Tavlei-FX-Catalog.zip';
const dir = mkdtempSync(join(tmpdir(), 'Tavlei FX catalog '));
const content = unzipSync(readFileSync(file));
const text = (key) => strFromU8(content[key]);
const data = (key, lhs) => {
  const code = text(key).trim();
  assert.ok(code.startsWith(lhs + '=') && code.endsWith(';'), key);
  return JSON.parse(code.slice(lhs.length + 1, -1));
};
const part = (index) => {
  assert.ok(Number.isSafeInteger(index) && index >= 0);
  return data('parts/' + index + '.js', 'globalThis.TavleiPart[' + index + ']');
};
const catalog = process.argv[3] || 'out/catalog';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  let total = 0,
    count = 0;
  for (const [key, value] of Object.entries(content)) {
    assert.ok(
      /^[\w./-]+$/.test(key) && !key.includes('..') && !key.startsWith('/') && key.length <= 240,
      key,
    );
    total += value.length;
    assert.ok(value.length <= 200e6);
    if (!/\.(png|jpg)$/.test(key))
      assert.doesNotMatch(
        text(key),
        /\/Users\/\w+\/|\/private\/var\/|file:\/\/\/|localhost:\d+|gh[pousr]_[0-9A-Za-z]{32}/i,
      );
    mkdirSync(dirname(join(dir, key)), { recursive: true });
    writeFileSync(join(dir, key), value);
  }
  assert.ok(Object.keys(content).length <= 1000 && total <= 500e6);
  const skill = skillFiles();
  assert.equal(Object.keys(content).filter(k => k.startsWith('skill/')).length, 6);
  for (const [key, bytes] of Object.entries(skill)) assert.ok(bytes.equals(content['skill/' + key]), key);
  assert.match(text('index.html'), /href="skill\/tavlei-fx\/SKILL\.md"/);
  assert.doesNotMatch(text('index.html'), /Tavlei-FX-(?:Skill|Catalog)\.zip/);
  const base = new URL('https://example.invalid/release/');
  for (const key of Object.keys(content).filter((name) => name.endsWith('.html'))) {
    for (const [, raw] of text(key).matchAll(/(?:src|href)="([^"]+)"/g)) {
      const href = new URL(raw, new URL(key, base));
      if (href.origin === base.origin) {
        const file = href.pathname.slice(base.pathname.length);
        assert.ok(href.pathname.startsWith(base.pathname) && Object.hasOwn(content, file), key + ' → ' + raw);
      }
    }
  }
  const search = data('home/catalog.js', 'globalThis.TavleiCatalog'),
    files = data('embed/files.js', 'globalThis.TavleiFiles');
  const ids = [...new Set(search.variants.map((v) => v.id))].sort();
  assert.deepEqual(Object.keys(files).sort(), ids);
  const credits = JSON.parse(text('licenses/assets.json'));
  const checked = new Set();
  for (const { id, style, elements } of search.variants) {
    const entry = part(files[id])[style],
      slug = id + '/' + style;
    assert.deepEqual(entry.fx, JSON.parse(readFileSync('effects/' + slug + '.fx.json')));
    assert.deepEqual(Object.keys(entry.stills), elements);
    for (const key of elements) {
      const stem = slug + (key === entry.fx.defaultElement ? '' : '.' + key);
      const poster = readFileSync(join(catalog, 'thumbs', stem + '.png'));
      assert.equal(entry.stills[key], 'data:image/png;base64,' + poster.toString('base64'), stem);
      count++;
    }
    assert.deepEqual(Object.keys(entry.files).sort(), assetsFor(entry.fx).sort());
    for (const [path, index] of Object.entries(entry.files))
      if (!checked.has(path)) {
        const encoded = part(index);
        assert.equal(
          encoded,
          'data:' + assetMime(path) + ';base64,' + readFileSync(path).toString('base64'),
          path,
        );
        assert.deepEqual(credits[path], JSON.parse(readFileSync(path + '.provenance.json')));
        checked.add(path);
      }
  }
  console.log('Verified', ids.length, 'IDs,', count, 'stills,', checked.size, 'assets and their provenance.');
  const errors = [];
  const watch = (p) => {
    p.on('pageerror', (error) => errors.push(error.message));
    p.setDefaultTimeout(10000);
  };
  const offline = await browser.newPage({
    viewport: { width: 1160, height: 752 },
    reducedMotion: 'reduce',
    offline: true,
  });
  watch(offline);
  const local = pathToFileURL(join(dir, 'index.html')).href;
  const requests = [];
  offline.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push('Network access');
    requests.push(req.url());
  });
  await offline.goto(local);
  await offline.locator('#take-task:enabled').waitFor();
  assert.equal(await offline.locator('#library optgroup option').count(), ids.length);
  const frame = offline.frameLocator('#viewport iframe');
  const still = async (target, query) => {
    await target.fill('#phrase', query);
    await target.press('#phrase', 'Enter');
    const img = target.frameLocator('#viewport iframe').locator('#still');
    await img.waitFor({ state: 'visible' });
    await img.evaluate((i) => i.decode());
    assert.equal(await img.evaluate((i) => i.naturalWidth), 320);
  };
  await still(offline, 'шар огня');
  assert.equal(await offline.textContent('#selected-id'), 'projectile/orb:fire');
  await offline.selectOption('#variant', 'toon:ice');
  await frame.locator('#still').waitFor({ state: 'visible' });
  assert.equal(
    await frame.locator('#still').getAttribute('src'),
    part(files['projectile/orb']).toon.stills.ice,
  );
  assert.ok(requests.filter((u) => u.includes('/parts/')).length <= 3, 'Load one definition per choice');
  await offline.click('[data-engine=unity]');
  assert.match(await offline.textContent('#instructions'), /projectile\/orb:ice/);
  await offline.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  );
  await offline.click('#take-link');
  assert.equal(
    await offline.inputValue('#manual-copy'),
    'https://tavlei.github.io/tavlei-fx/?fx=projectile%2Forb%3Aice&style=toon&engine=unity',
  );
  await offline.selectOption('#trigger', 'launch');
  await offline.click('#take-link');
  assert.equal(
    await offline.inputValue('#manual-copy'),
    'https://tavlei.github.io/tavlei-fx/?fx=projectile%2Forb%3Aice&style=toon&engine=unity&event=launch',
  );
  assert.match(await offline.textContent('#call'), /origin, aimPoint/);
  await offline.selectOption('#library', 'aura/wings');
  assert.equal(await offline.inputValue('#trigger'), '');
  await offline.click('[data-engine=three]');
  assert.match(await offline.textContent('#call'), /fx\.loop\('aura\/wings:\w+', target,/);
  await offline.click('[data-engine=unity]');
  await offline.selectOption('#library', 'status/burn');
  await frame.locator('#play').click();
  await frame.locator('canvas').waitFor();
  await frame.locator('#hit').click();
  await frame.locator('#play').click();
  await frame.locator('#replay').click();
  assert.match(await offline.textContent('#call'), /Fx.Status[\s\S]*handle.Remove/);
  for (const w of [320, 375, 640, 780, 940, 1024, 1340]) {
    await offline.setViewportSize({ width: w, height: 720 });
    assert.equal(await offline.evaluate(() => document.documentElement.scrollWidth), w);
  }
  await still(offline, 'falling fire meteor');
  await frame.locator('#play').click();
  await frame.locator('canvas').waitFor();
  assert.ok((await frame.locator('canvas').screenshot()).length > 1800);
  // The three guides all resolve offline over file URLs.
  await offline.click('a[href="guides/ground-contact/index.html"]');
  await offline.locator('#angle').waitFor();
  await offline.selectOption('#compare', 'through');
  await offline.click('[data-color=arcane]');
  assert.match(await offline.textContent('#call'), /nova\/ring:arcane/);
  assert.equal(await offline.getAttribute('#module', 'href'),
    '../../index.html?fx=nova%2Fring%3Aarcane&style=toon&event=landing');
  await offline.click('#module');
  await offline.waitForFunction(() => document.querySelector('#selected-id')?.textContent === 'nova/ring:arcane');
  assert.equal(await offline.inputValue('#trigger'), 'landing');
  await offline.click('a[href="guides/moving-wings/index.html"]');
  await offline.locator('#height:enabled').waitFor();
  await offline.click('[data-look=flame]');
  await offline.locator('#height:enabled').waitFor();
  await offline.click('#land');
  assert.equal(await offline.inputValue('#height'), '0');
  await offline.click('#land');
  assert.equal(await offline.inputValue('#height'), '1.35');
  await offline.click('a[href="../projectile-impact/index.html"]');
  await offline.locator('#play:enabled').waitFor();
  await offline.click('[data-shot=homing]');
  await offline.click('[data-engine=unity]');
  await offline.click('#flight');
  await offline.locator('#take-task:enabled').waitFor();
  assert.equal(await offline.textContent('#selected-id'), 'projectile/missile:fire');
  assert.match(await offline.textContent('#call'), /Fx\.Play/);
  await offline.close();
  const portal = 'https://example.invalid/portal/',
    root = 'https://games.invalid/release/52/project/';
  const p = await browser.newPage({ viewport: { width: 960, height: 620 }, reducedMotion: 'no-preference' });
  watch(p);
  await p.route('**/*', async (r) => {
    const url = r.request().url();
    if (url === portal)
      return r.fulfill({
        contentType: 'text/html',
        body:
          '<style>body{margin:0}iframe{border:0;width:100%;height:100%}</style><iframe sandbox="allow-scripts allow-same-origin allow-popups" src="' +
          root +
          'index.html"></iframe>',
      });
    if (url.startsWith(root) && content[url.slice(root.length).split('?')[0]])
      return r.fulfill({ path: resolve(dir, url.slice(root.length).split('?')[0]) });
    errors.push('Unexpected asset ' + url.split('?')[0]);
    return r.abort();
  });
  await p.goto(portal);
  const box = p.frameLocator('iframe');
  await box.locator('#take-task:enabled').waitFor();
  await box.frameLocator('#viewport iframe').locator('canvas').waitFor();
  await box.locator('#library').selectOption('status/freeze');
  assert.equal(await box.locator('#selected-id').textContent(), 'status/freeze:ice');
  await box.locator('#phrase').fill('氷の輪');
  await box.locator('#phrase').press('Enter');
  assert.equal(await box.locator('#selected-id').textContent(), 'nova/ring:ice');
  await box.frameLocator('#viewport iframe').locator('canvas').waitFor();
  await box.locator('#take-task').click();
  await box.locator('#manual-copy').waitFor();
  assert.match(await box.locator('#manual-copy').inputValue(), /nova\/ring:ice/);
  await box.locator('a[href="guides/projectile-impact/index.html"]').click();
  await box.locator('#play:enabled').waitFor();
  await box.locator('a[href="../moving-wings/index.html"]').click();
  await box.locator('#height:enabled').waitFor();
  await box.locator('[data-look=flame]').click();
  await box.locator('#height:enabled').waitFor();
  await box.locator('.brand').click();
  await box.locator('#take-task:enabled').waitFor();
  assert.deepEqual(errors, []);
  console.log(
    'File and portal playback, keyboard, seven widths, particles, reduced motion and copy fallback passed',
  );
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
