// Run from the repo root after building the site and a portable ZIP.
import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { unzipSync } from 'three/addons/libs/fflate.module.js';
import { buildSync } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { names, end, cueTimes } from '../examples/timber/timing.mjs';

const root = 'out/guides/tree-fall/';
const zip = process.argv[2] ?? 'out/Tavlei-FX-Tree-Fall.zip';
const prefix = '/tavlei-fx/guides/tree-fall/';
const content = unzipSync(readFileSync(zip));
const read = (f) => readFileSync(root + f);
const temp = mkdtempSync('out/Tree Fall ');
const doc = pathToFileURL(resolve(temp, 'Tree-Fall/Open.html')).href;
for (const [key, bytes] of Object.entries(content)) {
  assert.match(key, /^Tree-Fall\/[a-zA-Z0-9_.\-/]+$/);
  assert.ok(!key.includes('..'));
  const to = join(temp, key);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, bytes);
}
const events = {};
for (const name of names) {
  const file = 'Models/' + name + '.glb';
  const model = read(file);
  assert.ok(model.equals(content['Tree-Fall/' + file]));
  const data = JSON.parse(model.toString('utf8', 20, 20 + model.readUInt32LE(12)));
  events[name] = cueTimes(data);
}
const exercise = buildSync({
  stdin: {
    contents: `
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {fellTree} from './examples/timber/fell.mjs';
import {loadBody} from './examples/timber/stage.js';
window.exercise=async name=>{
 const data=await new GLTFLoader().loadAsync('Models/'+name+'.glb');
 const demo=loadBody({...data,scene:data.scene.clone(true)});
 const base=new T.Vector3(1,.4,-3),target=new T.Vector3(-1,3,1);
 const tree=fellTree(T,data,base,target);
 const got=[];
 let time=0, worst=0;
 for (const step of [.003,.069,.267,.217,.35,.547,.016,.259,.45,.421,1.3,2.76]){
  time+=step;
  tree.update(step,(event,t)=>got.push([event,t]));
  demo.pose(time);
  for(const child of data.scene.children){
    const p=demo.model.getObjectByName(child.name);
    worst=Math.max(worst,child.position.distanceTo(p.position),child.scale.distanceTo(p.scale),1-Math.abs(p.quaternion.dot(child.quaternion)));
  }
 }
 const aim=target.sub(base).setY(0).normalize();
 const error=aim.distanceTo(new T.Vector3(1,0,0).applyQuaternion(tree.heading.quaternion));
 return {got,worst,error};
};
`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: 'iife',
}).outputFiles[0].contents;
const browserType = process.argv.includes('--webkit') ? webkit : chromium;
const browser = await browserType.launch(
  browserType === webkit ? {} : { args: ['--mute-audio', '--enable-unsafe-swiftshader'] },
);
const issues = [];
const types = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  mjs: 'text/javascript',
  glb: 'model/gltf-binary',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  zip: 'application/zip',
};
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  const file = path.slice(prefix.length) || 'index.html';
  if (path.startsWith(prefix) && /^[a-zA-Z0-9_.\-/]+$/.test(file) && !file.includes('..')) {
    const mime = types[file.split('.').pop()];
    try {
      if (mime) {
        const bytes = file === 'Tavlei-FX-Tree-Fall.zip' ? readFileSync(zip) : read(file);
        res.writeHead(200, {
          'Content-Type': mime,
          'Content-Length': bytes.length,
          'Cache-Control': 'no-store',
        });
        return res.end(bytes);
      }
    } catch (error) {
      issues.push(error.message);
    }
  }
  res.writeHead(404).end();
});
await new Promise((resolve, reject) => server.on('error', reject).listen(0, '127.0.0.1', resolve));
const base = 'http://127.0.0.1:' + server.address().port + prefix;
function serve(p) {
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => issues.push(e.message));
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(base)) issues.push('Unexpected external asset');
  });
  p.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.status() + ' ' + r.url());
  });
}
async function ready(p, tree) {
  await p.waitForFunction(
    (name) =>
      document.getElementById('notice').hidden &&
      !document.getElementById('play').disabled &&
      document.querySelector('[data-tree][aria-pressed=true]').dataset.tree === name,
    tree,
  );
}
async function choose(p, name) {
  await p.locator('[data-tree=' + name + ']').click();
  await ready(p, name);
  const delta = Math.round((events[name].land - events[name].brush) * 1000);
  assert.match(await p.locator('#gap').innerText(), new RegExp(delta + ' ms'));
}
const picture = (p) => p.locator('#stage').evaluate((e) => e.toDataURL('image/png'));
try {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    acceptDownloads: true,
    viewport: { width: 1366, height: 768 },
  });
  await serve(p);
  await p.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (s) => {
          window.copied = s;
        },
      },
    }),
  );
  await p.goto(base + '?tree=apple&angle=-63&at=0.41');
  await ready(p, 'apple');
  assert.equal(await p.inputValue('#aim'), '-63');
  assert.equal(await p.inputValue('#time'), '0.41');
  await p.addScriptTag({ content: Buffer.from(exercise).toString('utf8') });
  for (const name of names) {
    const { got, worst, error } = await p.evaluate((n) => window.exercise(n), name);
    assert.deepEqual(got, Object.entries(events[name]));
    assert.ok(worst < 1e-5 && error < 1e-6, name + ' game vs scrubbing');
    await choose(p, name);
    const start = await picture(p);
    assert.ok(start.length > 12000);
    for (const [event, time] of Object.entries(events[name])) {
      const el = p.locator('[data-cue=' + event + ']');
      await el.click();
      assert.equal(await el.getAttribute('aria-current'), 'true');
      assert.equal(Number(await p.inputValue('#time')), time);
      assert.equal(new URL(p.url()).searchParams.get('at'), time.toFixed(3));
    }
    const fallen = await picture(p);
    assert.ok(fallen !== start, name + ' changes after impact');
    await p.click('#reset');
    assert.ok((await picture(p)) === start, name + ' restores frame zero');
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#model')]);
    assert.equal(download.suggestedFilename(), 'tavlei-' + name + '.glb');
    assert.ok(readFileSync(await download.path()).equals(read('Models/' + name + '.glb')));
  }
  console.log(
    browserType.name(),
    'all four clips, contacts, pose agreement, angle and direct downloads passed',
  );
  const stage = p.locator('#stage');
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox();
  const previous = await p.inputValue('#aim');
  await p.mouse.move(box.x + box.width * 0.13, box.y + box.height * 0.63);
  await p.mouse.down();
  await p.mouse.move(box.x + box.width * 0.76, box.y + box.height * 0.7, { steps: 3 });
  await p.mouse.up();
  assert.notEqual(await p.inputValue('#aim'), previous);
  await p.locator('#aim').focus();
  await p.keyboard.press('ArrowRight');
  await p.click('#speed');
  assert.equal(await p.getAttribute('#speed', 'aria-pressed'), 'true');
  await p.click('#play');
  await p.waitForFunction(() => Number(document.querySelector('#time').value) > 0.065);
  await p.click('#play');
  const t = Number(await p.inputValue('#time'));
  assert.ok(t > 0 && t < end);
  await p.waitForTimeout(120);
  assert.equal(Number(await p.inputValue('#time')), t);
  await p.click('#speed');
  await p.click('#play');
  await p.waitForFunction(() => document.getElementById('play').textContent.includes('Replay'));
  assert.equal(Number(await p.inputValue('#time')), end);
  await p.click('[data-cue=brush]');
  await p.click('#share');
  const link = new URL(await p.evaluate(() => window.copied));
  assert.equal(link.host, 'tavlei.github.io');
  assert.equal(link.searchParams.get('tree'), 'cherry');
  assert.equal(link.searchParams.get('at'), String(events.cherry.brush));
  await p.goto(base + link.search);
  await ready(p, 'cherry');
  assert.equal(await p.getAttribute('[data-cue=brush]', 'aria-current'), 'true');
  await p.click('#agent');
  const task = await p.evaluate(() => window.copied);
  assert.ok(
    task.includes('Models/cherry.glb') &&
      task.includes(link.href) &&
      task.includes('land at ' + events.cherry.land),
  );
  await p.click('#copy');
  assert.equal(await p.evaluate(() => window.copied), read('fell.mjs').toString().trim());
  await p.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw Error('Unavailable');
    };
  });
  await p.click('#share');
  assert.equal(await p.inputValue('#manual'), link.href);
  await p.evaluate(() => {
    for (const tree of ['spruce', 'apple', 'cherry', 'birch'])
      document.querySelector('[data-tree=' + tree + ']').click();
  });
  await ready(p, 'birch');
  for (const [width, height] of [
    [320, 584],
    [360, 720],
    [390, 844],
    [600, 768],
    [790, 930],
    [834, 1032],
    [1024, 768],
    [1366, 768],
    [1600, 900],
  ]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(100);
    const ok = await p.evaluate(() => {
      const root = document.documentElement;
      const active = ['#stage', '#play', '#speed', '#track', '#trees', '#events', '#model', '#agent', '#copy'];
      const boxes = active.map((q) => document.querySelector(q).getBoundingClientRect());
      return (
        root.scrollWidth <= innerWidth &&
        boxes.every((r) => r.width > 20 && r.left >= 0 && r.right <= innerWidth + 1) &&
        (innerWidth < 850 || boxes[1].bottom < innerHeight)
      );
    });
    assert.ok(ok, 'layout ' + width);
  }
  const [archive] = await Promise.all([p.waitForEvent('download'), p.click('#offline')]);
  assert.ok(readFileSync(await archive.path()).equals(readFileSync(zip)));
  const offline = await browser.newContext({
    offline: true,
    viewport: { width: 376, height: 720 },
    hasTouch: true,
  });
  const local = await offline.newPage();
  local.on('pageerror', (e) => issues.push(e.message));
  local.on('request', (req) => {
    if (/^https?:/.test(req.url())) issues.push(req.url());
  });
  await local.goto(doc);
  await ready(local, 'apple');
  for (const n of names) await choose(local, n);
  await local.locator('#stage').tap({ position: { x: 40, y: 90 } });
  await local.click('[data-cue=land]');
  assert.equal(Number(await local.inputValue('#time')), events.cherry.land);
  assert.equal(await local.locator('#model').getAttribute('href'), 'Models/cherry.glb');
  await offline.close();
  const fallback = await browser.newPage();
  await serve(fallback);
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args);
    };
  });
  await fallback.goto(base + '?tree=birch');
  await fallback.getByText(/needs WebGL/).waitFor();
  assert.ok(await fallback.isVisible('#still'));
  assert.equal(await fallback.getAttribute('#model', 'href'), 'Models/birch.glb');
  assert.deepEqual(issues, []);
  console.log(
    'Passed seek, jump links, clipboard, slow play, rapid selection, nine widths, ZIP, offline touch and WebGL fallback',
  );
} finally {
  server.close();
  await browser.close();
}
