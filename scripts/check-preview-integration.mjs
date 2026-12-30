// node --import tsx scripts/check-preview-integration.mjs out/preview [--webkit]
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, webkit } from 'playwright';
import { moduleGuide } from '../examples/previews/module.mjs';
import { gameEvents } from './game-events.mjs';

const root = process.argv[2] ?? 'out/preview';
const json = (name) => JSON.parse(readFileSync(join(root, name)));
const rows = json('index.json');
const captions = json('descriptions.ru.json');
const engine = process.argv.includes('--webkit') ? webkit : chromium;
const samples = new Map();
let variants = 0,
  hooks = 0;
for (const { slug, elements, element: preferred, role } of rows) {
  const effect = json('data/' + slug + '.json');
  for (const element of elements) {
    variants++;
    const selection = { slug, element, study: true };
    const pose = moduleGuide(effect, selection);
    const events = gameEvents(pose.row);
    for (const option of [undefined, ...events]) {
      const guide = moduleGuide(effect, { ...selection, event: option?.key });
      assert.ok(guide.task.includes(guide.setup), slug);
      assert.ok(guide.task.includes(guide.filename), slug);
      assert.ok(guide.task.includes(guide.snippet.split('\n').find((s) => !s.startsWith('//'))), slug);
      assert.equal(guide.task.includes('handle.proc()'), Boolean(guide.replay), slug);
      if (option) {
        assert.ok(guide.task.includes(option.task), slug);
        hooks++;
      }
    }
    if (element !== preferred) continue;
    const sample = { slug, effect, element, elements, events };
    const add = (key) => {
      if (!samples.has(key)) samples.set(key, sample);
    };
    if (!events.length) add('pose');
    if (pose.row.homing) add('tracking');
    if (role === 'movement' && slug.includes('_print/')) {
      assert.equal(events[0]?.key, 'step');
      add('step');
    }
    if (role === 'death' && slug.includes('_fall/')) {
      assert.equal(events[0]?.key, 'fell');
      add('fell');
    }
    if (events[0]?.key === 'trap') {
      const impact = effect.phases.find((phase) => phase.name === 'impact');
      assert.equal(impact.start, 1.4);
      assert.equal(events[0].at, 'trapPoint');
      add('trap');
    }
    if (pose.replay) add(role);
    if (events.some((e) => e.key === 'status')) add('status');
    if (elements.length > 1 && events.length > 0) add('palette');
    if (events.length > 1) add('events');
    if (captions[slug]) add('translated');
    add('any');
  }
}
console.log('Checked', variants, 'palettes and', hooks, 'event choices');

const base = 'https://local.invalid/tavlei-fx/preview/';
const browser = await engine.launch(
  engine === chromium ? { args: ['--mute-audio', '--enable-unsafe-swiftshader'] } : {},
);
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', acceptDownloads: true });
  page.setDefaultTimeout(18000);
  const errors = [];
  let templates = 0,
    downloads = 0;
  let stall;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('download', () => downloads++);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    }),
  );
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    const name = url.slice(base.length).split('?')[0] || 'index.html';
    if (!url.startsWith(base) || !/^[\w./-]+$/.test(name) || name.includes('..')) {
      errors.push('Unexpected request');
      return route.abort();
    }
    if (name === 'kit/effect.mjs.txt') {
      templates++;
      if (stall) {
        stall.requested.resolve();
        await stall.release.promise;
        return route.abort().catch(() => {});
      }
    }
    return route.fulfill({ path: join(root, name) });
  });
  const ready = () => page.locator('#get-module').waitFor();
  for (const sample of new Set(samples.values())) {
    const { slug, effect, events, elements } = sample;
    const requested = events.at(-1)?.key ?? 'invalid-unsupplied-event';
    await page.goto(base + '?fx=' + encodeURIComponent(slug) + '&event=' + requested);
    await ready();
    assert.equal(await page.inputValue('#trigger'), events.at(-1)?.key ?? '');
    assert.equal(await page.locator('#trigger').isVisible(), Boolean(events.length));
    if (!events.length) assert.equal(new URL(page.url()).searchParams.has('event'), false);
    const event = events[0]?.key;
    if (event) await page.selectOption('#trigger', event);
    const element = elements.find((e) => e !== sample.element) ?? sample.element;
    if (element !== sample.element) {
      await page.selectOption('#palette', element);
      await ready();
    }
    const guide = moduleGuide(effect, { slug, element, event, study: true });
    await page.click('#inspect-module');
    await page.click('#inspect-task');
    assert.equal(await page.textContent('#module-setup'), guide.setup);
    assert.equal(await page.textContent('#module-source'), guide.snippet);
    assert.equal(await page.textContent('#module-task'), guide.task);
    for (const [id, expected] of [
      ['copy-call', guide.snippet],
      ['copy-module-task', guide.task],
    ]) {
      await page.click('#' + id);
      await page.locator('#module-fallback').waitFor();
      assert.equal(await page.inputValue('#module-fallback'), expected);
    }
    assert.equal(templates, downloads, 'Inspecting and copying must not fetch the template');
    const t = await page.inputValue('#timeline');
    await page.click('#language');
    assert.equal(await page.locator('html').getAttribute('lang'), 'ru');
    assert.equal(await page.inputValue('#timeline'), t);
    assert.equal(new URL(page.url()).searchParams.get('event'), event ?? null);
    assert.equal(await page.textContent('#module-task'), guide.task);
    if (captions[slug]) await page.locator('#summary[lang=ru]').waitFor();
    assert.equal(
      await page.textContent('#summary'),
      captions[slug] ?? rows.find((r) => r.slug === slug).description,
    );
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#get-module')]);
    assert.equal(download.suggestedFilename(), guide.filename);
    const file = readFileSync(await download.path(), 'utf8');
    for (const line of (guide.setup + '\n' + guide.snippet).split('\n'))
      assert.ok(file.includes('// ' + line + '\n'));
    assert.ok(!file.includes('invalid-unsupplied-event'));
    if (guide.replay) assert.ok(file.includes(guide.replay));
    assert.deepEqual(errors, []);
  }
  const changing = samples.get('events');
  if (changing) {
    await page.goto(base + '?fx=' + encodeURIComponent(changing.slug));
    await ready();
    const before = downloads;
    stall = { requested: Promise.withResolvers(), release: Promise.withResolvers() };
    await page.click('#get-module');
    await stall.requested.promise;
    await page.selectOption('#trigger', changing.events[0].key);
    stall.release.resolve();
    stall = null;
    await page.waitForLoadState('networkidle');
    assert.equal(await page.locator('#get-module').isEnabled(), true);
    assert.equal(downloads, before);
    assert.equal(await page.textContent('#module-status'), '');
  }
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args);
    };
  });
  const noGpu = samples.get('palette') ?? samples.get('any');
  await page.goto(base + '?fx=' + encodeURIComponent(noGpu.slug) + '&element=' + noGpu.elements.at(-1));
  await ready();
  await page.locator('#recording').waitFor();
  assert.equal(
    await page.textContent('#module-task'),
    moduleGuide(noGpu.effect, { slug: noGpu.slug, element: noGpu.element, study: true }).task,
  );
  assert.deepEqual(errors, []);
  console.log(
    engine.name(),
    downloads,
    'module downloads, copy fallback, event changes and recorded preview passed',
  );
} finally {
  await browser.close();
}
