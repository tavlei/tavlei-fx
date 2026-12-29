// Validate the generated catalog, including each game call and a downloaded
// project in a fresh browser context. The test server is a Playwright route.
import { checkAgents } from './check-agents.mjs';
import { chromium } from 'playwright';
import { globSync, existsSync, readFileSync, mkdirSync, rmSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import assert from 'node:assert/strict';
import { eventNote } from '../public/event-note.mjs';
import { eventTitle } from '../public/labels.mjs';
import { gameEvents } from '../../scripts/game-events.mjs';
import { callFor, endCall } from '../../scripts/effect-call.mjs';

const root = process.argv[2] ?? 'out/catalog',
  prefix = '/tavlei-fx/catalog/',
  base = 'https://catalog.invalid' + prefix;
const text = (path) => readFileSync(join(root, path), 'utf8');
const styles = globSync('data/*/*/*.json', { cwd: root });
const ids = new Set(styles.map((k) => k.split('/').slice(1, 3).join('/')));
assert.ok(ids.size > 0);
checkAgents(root, text, ids);
const ts = [
  "import type {Fx} from '../runtimes/web/src/api';",
  'declare const fx: Fx;',
  'declare const target: Parameters<Fx["status"]>[0];',
];
const htmls = globSync('**/index.html', { cwd: root });
const sitemap = text('sitemap.xml');
let calls = 0,
  eventCalls = 0;
for (const page of htmls) {
  const doc = text(page);
  const canon = doc.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(canon, 'https://tavlei.github.io' + prefix + page.replace('index.html', ''));
  const indexed = !doc.includes('content="noindex"');
  assert.equal(sitemap.includes('<loc>' + canon + '</loc>'), indexed);
  assert.ok(!doc.includes('data-placeholder='));
  assert.ok(existsSync(join(root, page.replace('.html', '.md'))));
  if (!page.startsWith('en/effects/')) continue;
  const data = doc.match(/<script id="study" type="application\/json">([^<]*)<\/script>/)?.[1];
  if (!data) continue;
  const { rows } = JSON.parse(data);
  for (const row of rows) {
    const fx = JSON.parse(text('data/' + row.slug + '.json'));
    assert.equal(fx.id, row.id);
    assert.equal(fx.style, row.style);
    assert.deepEqual(row.elements, Object.keys(fx.elements));
    assert.deepEqual(row.attach, fx.taxonomy.attach);
    assert.equal(Boolean(row.homing), fx.motion.kind === 'homing');
    assert.ok(existsSync(join(root, 'thumbs/' + row.slug + '.png')));
    assert.match(
      row.source,
      /^https:\/\/github\.com\/tavlei\/tavlei-fx\/blob\/[0-9a-f]{40}\/effects\/.+\.fx\.ts$/,
    );
    for (const element of row.elements) {
      const path = row.slug + (element === fx.defaultElement ? '' : '.' + element);
      assert.ok(existsSync(join(root, 'thumbs/' + path + '.png')), path);
      assert.ok(row.frames[element] > 0 && row.frames[element] < fx.duration, path);
      assert.equal(row.crops[element].length, 3);
      if (element === fx.defaultElement) {
        assert.deepEqual(row.crops[element], row.crop);
        assert.equal(row.frames[element], row.frame);
      }
      ts.push('{', callFor(row, element), ...(endCall(row) ? [endCall(row)] : []), '}');
      calls++;
      for (const event of gameEvents(row)) {
        for (const lang of ['en', 'ja', 'zh', 'ru']) {
          assert.ok(eventNote(lang, event)?.length > 8, lang + ' ' + event.key);
          if (lang !== 'en') assert.notEqual(eventTitle(lang, event), event.title);
        }
        const paramType = event.live ? 'Parameters<Fx["status"]>[0]' : '[number, number, number]';
        const args = [event.at, event.from, event.to].filter(Boolean).map((name) => name + ': ' + paramType);
        if (event.key === 'status') args.push('durationSeconds: number');
        ts.push(
          'function checkEvent' + eventCalls++ + '(' + args.join(', ') + ') {',
          callFor(row, element, event.key),
          ...(endCall(row) ? [endCall(row)] : []),
          '}',
        );
      }
    }
  }
}
assert.equal(
  calls,
  styles.reduce((n, name) => n + Object.keys(JSON.parse(text(name)).elements).length, 0),
);
const tmp = mkdtempSync(resolve('out-check-catalog-'));
const src = join(tmp, 'snippets.ts');
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  writeFileSync(src, ts.join('\n'));
  execFileSync(
    'node_modules/.bin/tsc',
    [
      '--noEmit',
      '--strict',
      '--target',
      'ES2022',
      '--module',
      'esnext',
      '--moduleResolution',
      'bundler',
      '--skipLibCheck',
      src,
    ],
    { stdio: 'inherit' },
  );
  console.log('Checked', eventCalls, 'event-specific calls');
  console.log(
    'Validated',
    htmls.length,
    'pages,',
    ids.size,
    'effect IDs,',
    styles.length,
    'styles and',
    calls,
    'typed calls',
  );
  const ctx = await browser.newContext({
    viewport: { width: 1160, height: 822 },
    acceptDownloads: true,
    reducedMotion: 'reduce',
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(17000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 128));
  });
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()),
      path = u.pathname.slice(prefix.length);
    const file = join(root, path + (!path || path.endsWith('/') ? 'index.html' : ''));
    if (!u.href.startsWith(base) || !existsSync(file) || path.includes('..')) {
      errors.push(u.href);
      return r.abort();
    }
    return r.fulfill({ path: file });
  });
  const go = async (path) => {
    await p.goto(base + path, { waitUntil: 'load' });
  };
  const fit = async () => {
    for (const width of [320, 375, 765, 920, 1280]) {
      await p.setViewportSize({ width, height: 832 });
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    }
  };
  await go('');
  await fit();
  assert.equal(await p.locator('.card').count(), ids.size);
  const order = () => p.locator('.card').evaluateAll((links) => links.map((a) => a.pathname));
  const initialOrder = await order();
  for (const [query, id, palette, event] of [
    ['Smoke from a cottage chimney', 'environment_loop/chimney_smoke', 'neutral'],
    ['Взорви деревянную бочку', 'explosion/barrel', 'fire'],
    ['樽が爆発する', 'explosion/barrel', 'fire'],
    ['金属撞击', 'impact_surface/metal', 'physical'],
    ['зелёные плюсики при лечении', 'heal/bloom', 'nature'],
    ['冰盾', 'shield/bubble', 'ice'],
    ['aura/wings:fire', 'aura/wings', 'fire'],
    ['ice ring on landing PRIVATE_PHRASE', 'nova/ring', 'ice', 'landing'],
    ['огненные крылья в полёте', 'aura/wings', 'fire', 'flight'],
    ['落地时出现冰环', 'nova/ring', 'ice', 'landing'],
    ['着地時に氷の輪', 'nova/ring', 'ice', 'landing'],
    ['fireball when the wizard casts', 'projectile/orb', 'fire', 'launch'],
    ['ice nova never on landing', 'nova/ring', 'ice'],
    ['ice nova on landing and on hit', 'nova/ring', 'ice'],
  ]) {
    await p.fill('#search', query);
    const first = p.locator('.card:visible').first();
    const link = new URL(await first.getAttribute('href'), base);
    assert.ok(link.pathname.endsWith('/' + id + '/'), query + ' → ' + link.pathname);
    assert.equal(link.searchParams.get('element'), palette);
    assert.ok(link.searchParams.get('style'));
    assert.equal(link.searchParams.get('event'), event ?? null);
    assert.ok(!link.href.includes('PRIVATE_PHRASE'));
    assert.equal(new URL(p.url()).searchParams.get('search'), query);
  }
  await p.fill('#search', 'explosion/barrel:ice');
  await p.locator('#empty').waitFor();
  await p.click('#reset');
  assert.deepEqual(await order(), initialOrder);
  await p.fill('#search', 'does not exist 999');
  await p.locator('#empty').waitFor();
  await p.click('#reset');
  await p.selectOption('#role', 'projectile');
  await p.fill('#search', 'orb');
  await p.selectOption('#style', 'toon');
  await p.selectOption('#element', 'ice');
  const orbImage = p.locator('.card:visible img').first();
  assert.match(await orbImage.getAttribute('src'), /thumbs\/projectile\/orb\/toon\.ice\.png$/);
  await p.selectOption('#style', 'realistic');
  await p.selectOption('#element', 'lightning');
  assert.match(await orbImage.getAttribute('src'), /thumbs\/projectile\/orb\/realistic\.png$/);
  await p.locator('.card:visible').first().click();
  await p.locator('#play').waitFor();
  assert.equal(await p.inputValue('#style'), 'realistic');
  assert.equal(await p.inputValue('#element'), 'lightning');
  assert.match(await p.textContent('#snippet'), /projectile\/orb:lightning/);
  await p.selectOption('#style', 'toon');
  await p.locator('#play').waitFor();
  await p.selectOption('#element', 'ice');
  await p.locator('#play').waitFor();
  assert.match(await p.textContent('#snippet'), /orb:ice/);
  await p.click('#day');
  assert.equal(await p.getAttribute('#day', 'aria-pressed'), 'true');
  await p.click('#restart');
  await p.click('#play');
  await p.locator('#clock').evaluate((e) => {
    e.value = 0.13;
    e.dispatchEvent(new Event('input'));
  });
  assert.equal(await p.textContent('#time'), '0.13 s');
  await p.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  );
  await p.click('#copy');
  assert.equal(await p.inputValue('#manual'), await p.textContent('#snippet'));
  await p.selectOption('#engine', 'unity');
  assert.equal(await p.textContent('#time'), '0.13 s');
  assert.equal(new URL(p.url()).searchParams.get('engine'), 'unity');
  assert.match(
    await p.textContent('#snippet'),
    /Fx\.Play\("projectile\/orb", from: transform, to: target, element: "ice"/,
  );
  await p.click('#copy-task');
  assert.match(await p.inputValue('#manual'), /Unity 6 URP/);
  assert.match(await p.inputValue('#manual'), /projectile\/orb:ice/);
  assert.ok((await p.getAttribute('#setup-guide', 'href')).endsWith('#unity'));
  await p.click('#share');
  assert.equal(await p.inputValue('#manual'), p.url());
  await p.selectOption('#trigger', 'launch');
  assert.equal(await p.textContent('#time'), '0.13 s');
  assert.match(await p.textContent('#snippet'), /origin, aimPoint/);
  assert.match(await p.textContent('#task'), /chosen destination/);
  assert.equal(await p.isVisible('#manual'), false);
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('#zip')]);
  const pkg = unzipSync(readFileSync(await download.path()));
  const folder = download.suggestedFilename().replace(/\.zip$/, '') + '/';
  const unpack = (file) => strFromU8(pkg[folder + file]);
  assert.ok(!unpack('README.md').includes('/pull/'));
  assert.equal(
    JSON.parse(unpack('effect.json')).defaultElement,
    JSON.parse(text('data/projectile/orb/toon.json')).defaultElement,
  );
  const snap = join(tmp, 'Play.html');
  writeFileSync(snap, unpack('Play.html'));
  const ctx2 = await browser.newContext({ offline: true, reducedMotion: 'reduce' });
  const local = await ctx2.newPage();
  local.on('pageerror', (err) => errors.push(err.message));
  await local.goto(pathToFileURL(snap).href);
  await local.locator('#scene').waitFor();
  assert.equal(await local.locator('#element').inputValue(), 'ice');
  await ctx2.close();
  await fit();
  for (const lang of ['ru', 'zh', 'ja', 'en']) {
    await p.selectOption('#language', prefix + lang + '/effects/projectile/orb/');
    await p.waitForURL((url) => url.pathname === prefix + lang + '/effects/projectile/orb/');
    assert.equal(await p.inputValue('#element'), 'ice');
    assert.equal(await p.inputValue('#engine'), 'unity');
    assert.equal(await p.inputValue('#trigger'), 'launch');
    assert.match(await p.textContent('#snippet'), /origin, aimPoint/);
    await p.locator('#play').waitFor();
    await fit();
  }
  await go('ru/effects/projectile/missile/?element=fire&event=launch&junk=PRIVATE_PHRASE#discard');
  await p.locator('#play').waitFor();
  assert.equal(await p.inputValue('#trigger'), 'launch');
  assert.equal(await p.textContent('#trigger option:checked'), 'При запуске');
  assert.match(await p.textContent('#setup'), /сам объект target/);
  for (const width of [320, 390, 1100]) {
    await p.setViewportSize({ width, height: 830 });
    const bottom = await p.locator('#stage').evaluate((e) => e.getBoundingClientRect().bottom);
    assert.ok((await p.locator('#hint').evaluate((e) => e.getBoundingClientRect().top)) >= bottom);
  }
  assert.match(await p.textContent('#snippet'), /from: wand, to: target/);
  await p.selectOption('#engine', 'unity');
  assert.match(await p.textContent('#snippet'), /from: wand, to: target/);
  await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await p.click('#share');
  const shared = new URL(await p.inputValue('#manual'));
  assert.equal(shared.searchParams.get('event'), 'launch');
  assert.equal(shared.searchParams.get('engine'), 'unity');
  assert.ok(!shared.href.includes('PRIVATE_PHRASE') && !shared.hash);
  await p.selectOption('#trigger', '');
  assert.ok(!new URL(p.url()).searchParams.has('event'));
  await go('en/effects/slash/ground/?style=toon&event=swing');
  assert.equal(await p.inputValue('#trigger'), 'swing');
  await p.selectOption('#style', 'realistic');
  assert.equal(await p.inputValue('#trigger'), '');
  assert.ok(!new URL(p.url()).searchParams.has('event'));
  await go('en/effects/projectile/orb/?event=constructor');
  assert.equal(await p.inputValue('#trigger'), '');
  assert.doesNotMatch(await p.textContent('#task'), /constructor/);
  await go('en/elements/ice/');
  assert.equal(await p.inputValue('#element'), 'ice');
  await p.locator('.card:visible').first().click();
  await p.locator('#play').waitFor();
  assert.equal(await p.inputValue('#element'), 'ice');
  await go('ru/effects/status/burn/?engine=unity&style=realistic');
  await p.locator('#play').waitFor();
  assert.equal(await p.inputValue('#engine'), 'unity');
  assert.match(await p.textContent('#snippet'), /Fx\.Status\(transform, "status\/burn".*style: "realistic"/);
  assert.match(await p.textContent('#snippet'), /handle\.Remove\(\);/);
  await p.selectOption('#engine', 'three');
  assert.match(await p.textContent('#snippet'), /fx\.status\(target,/);
  assert.ok(!new URL(p.url()).searchParams.has('engine'));
  await fit();
  await go('en/effects/aura/wings/?style=realistic&element=fire');
  await p.locator('#play').waitFor();
  assert.match(await p.textContent('#snippet'), /fx\.loop\('aura\/wings:fire', target,/);
  assert.match(await p.textContent('#task'), /child Object3D/);
  await go('en/effects/vortex/black_hole/');
  await p.locator('#play').waitFor();
  assert.equal(await p.textContent('#play'), 'Play');
  assert.match(await p.textContent('#snippet'), /fx.loop/);
  const compound = styles.map((s) => JSON.parse(text(s))).find((fx) => fx.taxonomy.lifecycle === 'compound');
  await go('en/effects/' + compound.id + '/?style=' + compound.style);
  await p.locator('#hit').click();
  assert.equal(await p.textContent('#play'), 'Pause');
  await p.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : orig.call(this, type, ...args);
    };
  });
  await go('en/effects/projectile/orb/?style=toon&element=ice');
  await p.locator('#poster').waitFor();
  await p.waitForFunction(() => {
    const poster = document.querySelector('#poster');
    return (
      poster.src.endsWith('/projectile/orb/toon.ice.png') && poster.complete && poster.naturalWidth === 320
    );
  });
  await p.selectOption('#element', 'fire');
  await p.waitForFunction(() => document.querySelector('#poster').src.endsWith('/projectile/orb/toon.png'));
  assert.match(await p.textContent('#status'), /WebGL 2/);
  assert.deepEqual(errors, []);
  console.log(
    'Search, available palettes, four languages, five widths, playback, fallback, clipboard and offline project passed.',
  );
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
