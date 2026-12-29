// Run after node scripts/build-gate.mjs. Exercise the code copied from
// the page against every node of the four GLBs, including the return trip.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { chromium, webkit } from 'playwright';
import { buildSync } from 'esbuild';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import { switches, share } from '../examples/gate/switches.mjs';

const root = 'out/guides/owl-gate';
const read = (f) => readFileSync(join(root, f));
const name = 'Tavlei-FX-Owl-Gate';
const entries = unzipSync(read(name + '.zip'));
const dir = 'out/Owl Gate Check';
for (const [file, body] of Object.entries(entries)) {
  assert.match(file, /^Tavlei-FX-Owl-Gate\/[a-zA-Z0-9_./-]+$/);
  assert(!file.includes('..'));
  const path = join(dir, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
}
for (const f of [
  'link-switches.mjs',
  'gate.js',
  'gate.css',
  ...switches.map((s) => 'models/' + s.id + '.glb'),
])
  assert.ok(read(f).equals(entries[name + '/' + f]));
const local = pathToFileURL(resolve(dir, name, 'Open.html')).href;
const base = 'https://scene.test/tavlei-fx/guides/owl-gate/';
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
const widths = [320, 360, 390, 430, 540, 670, 671, 767, 900, 1024, 1440];

async function exercise(page) {
  const sample = await page.locator('#code').textContent();
  assert.equal(sample, readFileSync('examples/gate/setup.js', 'utf8').trim());
  const source = buildSync({
    stdin: {
      resolveDir: resolve('examples/gate'),
      contents: `
    import * as T from 'three';
    const scene=new T.Scene();
    ${sample}
    const check=(condition)=>{ if(!condition)throw Error('Invalid switch sequence') };
    lever(true);
    check(!tick(.7));
    check(!tick(.8));
    check(tick(7));
    lever(false);
    check(!gate.open);
    check(!tick(8));
    let max=0,samples=0;
    for(const [i,model] of props.entries()){
      const root=model.scene.clone();
      const mixer=new T.AnimationMixer(root);
      const reset=model.animations.find(c=>c.name==='Reset');
      const action=mixer.clipAction(reset).setLoop(T.LoopOnce,1).play();
      action.paused=true;
      const {start,end}=gate.steps[i];
      const count=Math.ceil((end-start)*120);
      for(let j=0;j<=count;j++){
        const t=(end-start)*j/count;
        gate.seek(t+start);
        action.time=reset.duration-t;
        mixer.update(0);
        for(const part of model.scene.children){
          const ref=root.getObjectByName(part.name);
          max=Math.max(max,part.position.distanceTo(ref.position),part.scale.distanceTo(ref.scale),1-Math.abs(part.quaternion.dot(ref.quaternion)));
          samples++;
        }
      }
    }
    for(let i=1;i<90;i++){
      const time=i*gate.duration/90;
      gate.seek(time);
      const saved=props.flatMap(({scene:s})=>s.children.map(n=>{n.updateMatrix();return n.matrix.clone()}));
      lever(false);tick(.017);lever(true);tick(.017);
      const after=props.flatMap(({scene:s})=>s.children);
      for(const [j,n] of after.entries()){
        n.updateMatrix();
        for(let k=0;k<16;k++)max=Math.max(max,Math.abs(n.matrix.elements[k]-saved[j].elements[k]));
      }
    }
    gate.dispose();
    window.verified={max,samples};
    `,
    },
    write: false,
    format: 'esm',
    bundle: true,
  }).outputFiles[0].text;
  await page.addScriptTag({ type: 'module', content: source });
  await page.waitForFunction(() => window.verified);
  const result = await page.evaluate(() => window.verified);
  console.log('Track comparison and reversals', result);
  assert(result.samples > 4900 && result.max < 0.00005);
}
async function tour(offline) {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 940 } });
  page.setDefaultTimeout(14000);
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
  await page.goto(offline ? local : base + '?at=3.505&tracking=drop#test');
  const pick = (s) => page.locator(s);
  await pick('canvas').waitFor({ state: 'visible' });
  assert.equal(await pick('#time').inputValue(), offline ? '0' : '3505');
  assert.equal(await pick('#state').getAttribute('data-open'), null);
  await pick('#share').click();
  const copied = () => (offline ? pick('#manual').inputValue() : page.evaluate(() => window.copied));
  assert.equal(await copied(), share(offline ? 0 : 3.505));
  await pick('[data-copy=prompt]').click();
  assert.equal(await copied(), await pick('#prompt').textContent());
  await pick('[data-copy=code]').click();
  assert.equal(await copied(), await pick('#code').textContent());
  if (offline) await pick('#manual').evaluate((e) => (e.hidden = true));
  const pins = pick('#marks button');
  for (const [i, at] of [764, 1386, 2664, 3505, 4487].entries()) {
    await pins.nth(i).click();
    assert.equal(await pick('#time').inputValue(), String(at));
    assert.equal(await pick('#marks [data-lit]').count(), i + 1);
    assert.equal(await pick('#marks [aria-current]').count(), 1);
  }
  assert.equal(await pick('#state').textContent(), 'Passage open');
  await pick('#slow').check();
  await pick('#go').click();
  await page.waitForFunction(() => Number(document.querySelector('#time').value) < 4390);
  await pick('#hold').click();
  const paused = await pick('#time').inputValue();
  await page.waitForTimeout(130);
  assert.equal(await pick('#time').inputValue(), paused);
  assert.equal(await pick('#hold').textContent(), 'Resume');
  await pick('#slow').uncheck();
  await pick('#go').click();
  await page.waitForFunction(() => document.querySelector('#state').hasAttribute('data-open'));
  await pick('#time').press('Home');
  assert.equal(await pick('#state').textContent(), 'Closed');
  await pick('#go').click();
  await page.waitForFunction(() => Number(document.querySelector('#time').value) >= 200);
  await pick('#go').click();
  await page.waitForFunction(() => document.querySelector('#state').textContent === 'Closed');
  await pins.last().click();
  if (!offline) {
    assert.equal(page.url(), base + '?at=4.487');
    await exercise(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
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
        ];
      });
      console.log('Width', width, stats);
      assert.ok(stats[0] <= 0 && stats[1] <= 1 && stats[2] <= 1 && stats[3] > 205);
      if (process.env.VISUAL && [320, 390, 670, 671, 1440].includes(width))
        await page.screenshot({ path: 'out/gate-' + browserType.name() + '-' + width + '.jpg', quality: 90 });
    }
  }
  await page.close();
}

try {
  await tour(false);
  await tour(true);
  assert.deepEqual(errors, []);
  console.log(browserType.name(), 'online and extracted ZIP passed');
} finally {
  await browser.close();
}
