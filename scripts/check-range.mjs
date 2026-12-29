// Run after node scripts/build-range.mjs. Verify the published models,
// the player, the copied code and the extracted archive.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { chromium, webkit } from 'playwright';
import { buildSync } from 'esbuild';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import { models, towers, targets, linkFor, snippet, arrange, placeTarget } from '../examples/range/range.mjs';
import { planShot } from '../examples/range/plan-shot.mjs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Texture, Vector3, Group } from 'three';

const root = 'out/guides/lead-shot';
const read = (f) => readFileSync(join(root, f));
const name = 'Tavlei-FX-Lead-Shot';
const entries = unzipSync(read(name + '.zip'));
const dir = 'out/Lead Shot Check';
for (const [file, body] of Object.entries(entries)) {
  assert.match(file, /^Tavlei-FX-Lead-Shot\/[a-zA-Z0-9_./-]+$/);
  assert(!file.includes('..'));
  const path = join(dir, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
}
for (const f of [
  'plan-shot.mjs',
  'range.mjs',
  'lead.js',
  'range.css',
  ...models.map(([id]) => 'models/' + id + '.glb'),
])
  assert.ok(read(f).equals(entries[name + '/' + f]));
const local = pathToFileURL(resolve(dir, name, 'Open.html')).href;
const base = 'https://scene.test/tavlei-fx/guides/lead-shot/';
const types = {
  html: 'text/html',
  mjs: 'text/javascript',
  js: 'text/javascript',
  svg: 'image/svg+xml',
  css: 'text/css',
  jpg: 'image/jpeg',
  glb: 'model/gltf-binary',
  zip: 'application/zip',
};
const browserType = process.argv.includes('--webkit') ? webkit : chromium;
const browser = await browserType.launch(
  browserType === webkit ? {} : { args: ['--mute-audio', '--enable-unsafe-swiftshader'] },
);
const errors = [];
const widths = [320, 360, 390, 430, 446, 540, 616, 767, 900, 901, 1024, 1091, 1280, 1440];

async function checkPoses() {
  const loader = new GLTFLoader().register(() => ({
    name: 'cpu',
    loadTexture: () => Promise.resolve(new Texture()),
  }));
  const all = await Promise.all(
    models.map(([id]) => loader.parseAsync(Uint8Array.from(read('models/' + id + '.glb')).buffer, '')),
  );
  const root = new Group();
  const point = (model, key) => model.scene.getObjectByName(key).getWorldPosition(new Vector3());
  let shots = 0,
    nearest = Infinity,
    farthest = 0,
    maxJump = 0;
  for (const [i, tower] of towers.entries())
    for (const [j, target] of targets.entries()) {
      const a = all[i],
        b = all[4 + j];
      root.add(a.scene, b.scene);
      arrange(a, b, i, j);
      for (const lead of [false, true])
        for (let centis = 40; centis <= 100; centis++) {
          const flight = centis / 100;
          const plan = planShot(a, b, { lead, flight, placeTarget });
          assert.equal(plan.connects, lead, tower[0] + ' to ' + target[0] + ' at ' + flight);
          if (!lead) {
            nearest = Math.min(nearest, plan.distance);
            farthest = Math.max(farthest, plan.distance);
          }
          const capture = (who) =>
            who.scene.children.map((o) => {
              o.updateMatrix();
              return o.matrix.clone();
            });
          plan.seek(plan.release);
          const expected = capture(a);
          assert.ok(point(a, 'muzzle').distanceTo(plan.origin) < 1e-6);
          plan.seek(plan.contact);
          const q = point(b, 'bullseye');
          assert.ok(q.distanceTo(plan.atContact) < 1e-6);
          plan.seek(plan.contact + 0.0001);
          maxJump = Math.max(maxJump, q.distanceTo(point(b, 'bullseye')));
          plan.seek(plan.release);
          assert.deepEqual(capture(a), expected);
          plan.seek(0);
          const events = [];
          while (!plan.end) events.push(...plan.advance(0.107));
          assert.deepEqual(
            events.map((e) => e.kind),
            ['release', lead ? 'hit' : 'miss'],
          );
          assert.equal(events[0].time, plan.release);
          assert.equal(events[1].time, plan.contact);
          assert.ok(events[1].point.distanceTo(lead ? plan.atContact : plan.atLaunch) < 1e-6);
          plan.dispose();
          shots++;
        }
      root.remove(a.scene, b.scene);
    }
  console.log({ shots, nearest, farthest, maxJump });
  assert.ok(maxJump < 0.0001 && nearest > 0.6 && farthest < 1.9 && shots === 1952);
}

async function exercise(page) {
  const sample = await page.locator('#source').textContent();
  assert.equal(sample, snippet({ tower: 1, target: 3, flight: 0.83, lead: false }));
  const source = buildSync({
    stdin: {
      resolveDir: resolve('examples/range'),
      contents: `
   import * as T from 'three';
   ${sample}
   const scene=new T.Scene(),attempt=await makeShot(scene);
   const {shot}=attempt;
   const events=[];
   const emit=e=>events.push(e.kind);
   const p=step(attempt,shot.release+.4,emit);
   const offset=p.distanceTo(shot.arc.at(.4));
   const after=step(attempt,10,emit);
   shot.dispose();
   window.verified={offset,events,after,count:scene.children.length};
   `,
    },
    write: false,
    format: 'esm',
    bundle: true,
  }).outputFiles[0].text;
  await page.addScriptTag({ type: 'module', content: source });
  await page.waitForFunction(() => window.verified);
  const { offset, events, after, count } = await page.evaluate(() => window.verified);
  assert.ok(offset < 1e-9 && count === 2);
  assert.equal(after, null);
  assert.deepEqual(events, ['release', 'miss']);
}

async function tour(offline) {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 940 } });
  page.setDefaultTimeout(18000);
  page.on('pageerror', (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  page.on('request', (r) => {
    if (offline && /^https?:/.test(r.url())) errors.push('Unexpected network load');
  });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(text) {
          if (location.protocol === 'file:') throw Error('No clipboard permission');
          window.copied = text;
        },
      },
    }),
  );
  await page.route('https://**/*', (r) => {
    const u = r.request().url();
    if (!offline && u.startsWith(base)) {
      const path = u.slice(base.length).split('?')[0] || 'index.html';
      assert.match(path, /^[A-Za-z0-9_.\/-]+$/);
      assert(!path.includes('..'));
      return r.fulfill({ body: read(path), contentType: types[path.split('.').at(-1)] });
    }
    return r.abort();
  });
  const reads = new Set();
  page.on('request', (r) => {
    if (r.url().endsWith('.glb')) reads.add(r.url());
  });
  await page.goto(offline ? local : base + '?at=1.361&lang=ru&tracking=private#test');
  const pick = (s) => page.locator(s);
  const time = async () => Number(await pick('#time').inputValue()) / 1e6;
  const copied = () => (offline ? pick('#manual').inputValue() : page.evaluate(() => window.copied));
  await pick('canvas').waitFor({ state: 'visible' });
  assert.equal(reads.size, offline ? 0 : 2);
  if (!offline) {
    assert.equal(await pick('h1').textContent(), 'Выстрел с упреждением');
    assert.equal(await pick('#contact').getAttribute('aria-pressed'), 'true');
    await pick('#lang').click();
  }
  assert.equal(await time(), offline ? 1.037 : 1.361);
  assert.equal(await pick('#outcome').textContent(), 'Hit');
  assert.equal(
    await pick('#source').textContent(),
    Buffer.from(entries[name + '/shot-example.mjs'])
      .toString('utf8')
      .trim(),
  );
  await pick('#contact').click();
  await pick('label:has(#now)').click();
  assert.equal(await pick('#outcome').textContent(), 'Miss');
  assert.equal(await pick('#distance').textContent(), '1.23 m');
  assert.equal(await time(), 1.361);
  await pick('#guide').uncheck();
  await pick('#share').click();
  const link = await copied();
  assert.equal(link, linkFor({ tower: 0, target: 0, lead: false, flight: 0.72, lang: 'en' }, 1.361, false));
  assert.equal(new URL(link).searchParams.get('path'), 'off');
  await pick('#guide').check();
  await pick('#release').click();
  assert.equal(await time(), 0.641);
  await pick('#time').press('ArrowRight');
  assert.ok(Math.abs((await time()) - 0.641 - 1 / 60) < 0.000001);
  await pick('#time').press('Home');
  assert.equal(await time(), 0);
  await pick('#slow').check();
  await pick('#go').click();
  await page.waitForFunction(() => Number(document.querySelector('#time').value) > 50000);
  await pick('#go').click();
  const paused = await time();
  await page.waitForTimeout(120);
  assert.equal(await time(), paused);
  assert.equal(await pick('#go').textContent(), 'Resume');
  await pick('#slow').uncheck();
  await pick('#go').click();
  await page.waitForFunction(() => document.querySelector('#go').textContent === 'Replay');
  await pick('#restart').click();
  assert.equal(await time(), 0);

  const setPair = async (tower, target) => {
    await pick('#tower').selectOption(String(tower));
    await pick('#target').selectOption(String(target));
    await page.waitForSelector('#demo[aria-busy="false"]');
    assert.ok(await pick('canvas').isVisible());
  };
  for (let i = 0; i < 4; i++) {
    await setPair(i, i);
    await pick('#contact').click();
    assert.equal(await pick('#outcome').textContent(), 'Miss');
    const stamp = await time();
    await pick('label:has(#ahead)').click();
    assert.equal(await time(), stamp);
    assert.equal(await pick('#outcome').textContent(), 'Hit');
    await pick('label:has(#now)').click();
  }
  assert.equal(reads.size, offline ? 0 : 8);
  await setPair(1, 3);
  await pick('#flight').evaluate((e) => {
    e.value = 83;
    e.dispatchEvent(new Event('input'));
  });
  assert.equal(await time(), 1.553);
  assert.equal(
    await pick('#source').textContent(),
    snippet({ tower: 1, target: 3, flight: 0.83, lead: false }),
  );
  for (const [button, patterns] of [
    [
      '#copyTask',
      ['models/acorn-sling.glb', 'models/copper-snail.glb', 'lead = false', '0.83', 'acorn mesh'],
    ],
    ['#copyCode', ["loader.loadAsync('models/acorn-sling.glb')", 'flight: 0.83, lead: false']],
    ['#share', ['aim=now', 'target=copper-snail', 'at=1.553000']],
  ]) {
    await pick(button).click();
    const s = await copied();
    for (const pattern of patterns) assert.ok(s.includes(pattern), pattern);
  }
  // Render the same time after very different frames. This also catches
  // stale trail segments surviving a jump to the impact or a second shot.
  await pick('label:has(#ahead)').click();
  const identical = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    const seek = (t) => {
      const e = document.getElementById('time');
      e.value = t;
      e.dispatchEvent(new Event('input'));
      return c.toDataURL();
    };
    const before = seek(490000),
      a = seek(1651000);
    const during = seek(1444000),
      b = seek(1651000);
    return a.length > 30000 && a === b && before !== during && a !== before;
  });
  assert.equal(identical, true);
  if (!offline) {
    await pick('label:has(#now)').click();
    await exercise(page);
    await pick('#lang').click();
    await page.evaluate(() => window.scrollTo(0, 0));
    for (const width of widths) {
      await page.setViewportSize({ width, height: 930 });
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      );
      const stats = await page.evaluate(() => {
        const c = document.querySelector('canvas');
        return [
          document.body.scrollWidth - innerWidth,
          Math.abs(c.width - c.clientWidth),
          Math.abs(c.height - c.clientHeight),
          c.clientHeight,
          c.clientWidth / c.clientHeight,
        ];
      });
      assert.ok(
        stats[0] <= 0 &&
          stats[1] <= 1 &&
          stats[2] <= 1 &&
          stats[3] > 175 &&
          stats[4] > 1.6 &&
          stats[4] < 2.01,
        width + ' ' + stats.join(','),
      );
      if (process.env.VISUAL && [320, 390, 446, 901, 1440].includes(width))
        await page.screenshot({ path: 'out/lead-' + browserType.name() + '-' + width + '.jpg', quality: 90 });
    }
    console.log(widths.length, 'viewport widths passed');
    await page.goto(base + '?tower=unknown&target=/x&at=900&flight=.11&path=off');
    await pick('canvas').waitFor({ state: 'visible' });
    assert.equal(await pick('#guide').isChecked(), false);
    assert.equal(await time(), 1.037);
    assert.equal(await pick('#flight').inputValue(), '72');
  }
  await page.close();
}
async function fallback() {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 850 } });
  await page.route('**/*', (r) => {
    const file = r.request().url().slice(base.length) || 'index.html';
    if (!['index.html', 'cover.jpg', 'mark.svg', 'range.css'].includes(file)) return r.abort();
    return r.fulfill({ body: read(file), contentType: types[file.split('.').at(-1)] });
  });
  await page.goto(base);
  assert.equal(await page.locator('#cover').isVisible(), true);
  assert.equal(await page.locator('#settings').isVisible(), false);
  assert.equal(
    await page.locator('#source').textContent(),
    snippet({ tower: 0, target: 0, flight: 0.72, lead: true }),
  );
  assert.equal(await page.locator('a.download').getAttribute('href'), name + '.zip');
  await page.close();
}
try {
  await checkPoses();
  await fallback();
  await tour(false);
  await tour(true);
  assert.deepEqual(errors, []);
  console.log(browserType.name(), 'hosted player, extracted ZIP and copied code passed');
} finally {
  await browser.close();
}
