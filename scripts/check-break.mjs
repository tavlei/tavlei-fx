import { chromium } from 'playwright';
import { buildSync } from 'esbuild';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { models } from '../examples/break/pose.mjs';

const base = 'https://tavlei.github.io/tavlei-fx/guides/model-break/';
const root = 'out/guides/model-break/';
const offline = process.argv[2] && pathToFileURL(resolve(process.argv[2])).href;
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
const faults = [];
// Browser downloads can bypass a test route. Serve the actual GLBs on
// loopback so a check never reaches the live site, even before launch.
const prefix = new URL(base).pathname;
const types = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  glb: 'model/gltf-binary',
  jpg: 'image/jpeg',
};
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://127.0.0.1').pathname;
  const name = path.startsWith(prefix)
    ? path.slice(prefix.length) || 'index.html'
    : models.some((m) => '/' + m.id + '.glb' === path)
      ? 'Models' + path
      : '';
  const type = types[name.split('.').at(-1)];
  if (!/^(Models\/)?[a-z0-9-]+\.[a-z]+$/.test(name) || !type || !existsSync(join(root, name))) {
    faults.push(path);
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader('content-type', type);
  res.end(readFileSync(join(root, name)));
});
if (!offline) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
}
const url = offline || 'http://127.0.0.1:' + server.address().port + prefix;
async function create(disabled = false) {
  const p = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1240, height: 840 } });
  p.on('pageerror', (e) => faults.push(e.message));
  p.setDefaultTimeout(12500);
  await p.addInitScript((disable) => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.lastCopy = text;
        },
      },
    });
    if (disable) {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.includes('webgl') ? null : get.call(this, type, ...args);
      };
    }
  }, disabled);
  await p.route('**/*', (route) => {
    const target = new URL(route.request().url());
    if (offline ? target.protocol === 'file:' : target.origin === new URL(url).origin)
      return route.continue();
    faults.push(target.href);
    return route.abort();
  });
  return p;
}
try {
  const p = await create();
  await p.goto(url);
  await p.locator('#timing:enabled').waitFor();
  assert.equal(await p.locator('#play').textContent(), 'Play sequence');
  const pin = (i) =>
    p
      .locator('.pin')
      .nth(i)
      .evaluate((el) => [parseFloat(el.style.left), parseFloat(el.style.top)]);
  for (const width of [320, 375, 414, 617, 862, 890, 997, 1192, 1400]) {
    await p.setViewportSize({ width, height: 810 });
    await p.waitForFunction(
      () =>
        Math.abs(document.querySelector('canvas').width - document.querySelector('canvas').clientWidth) < 2,
    );
    assert.equal(await p.locator('body').evaluate((el) => el.scrollWidth), width);
    const [x0, y0] = await pin(0),
      [x1, y1] = await pin(1);
    assert.ok(x0 > 0 && x0 < 50 && x1 > 50 && x1 < 100 && Math.abs(y1 - y0) > 15 && y1 < 100);
  }
  for (const model of models) {
    const id = model.id;
    await p.locator('[data-id="' + id + '"]').click();
    await p.locator('#timing:enabled').waitFor();
    assert.ok((await p.locator('#kept').textContent()).includes('jump 0.0'));
    assert.ok(!(await p.locator('#cut').textContent()).includes('jump 0.0'));
    await p.locator('#before').click();
    const [x0, y0] = await pin(0),
      [x1, y1] = await pin(1);
    assert.ok(Math.abs(x1 - x0 - 50) < 0.001 && Math.abs(y1 - y0) < 0.001);
    await p.locator('#hit').click();
    assert.deepEqual(await pin(1), [x1, y1]);
    const file = p.waitForEvent('download');
    await p.locator('#download').click();
    const dl = await file;
    assert.equal(dl.suggestedFilename(), id + '.glb');
    assert.deepEqual(readFileSync(await dl.path()), readFileSync(root + 'Models/' + id + '.glb'));
    await p.locator('#copy').click();
    const code = await p.evaluate(() => window.lastCopy);
    assert.ok(code.includes("'/" + id + ".glb'"));
    // Bundle the text the user actually copied. Run a full lifecycle in
    // the browser against the real binary and an otherwise empty scene.
    if (!offline) {
      const js = buildSync({
        stdin: {
          contents: code + "\nimport {Scene} from 'three';window.testBuilding=()=>addBuilding(new Scene());",
          resolveDir: resolve('examples/break'),
        },
        write: false,
        format: 'iife',
        bundle: true,
        minify: true,
        target: 'es2022',
      }).outputFiles[0].text;
      await p.addScriptTag({ content: js });
      const lifecycle = await p.evaluate(async () => {
        const game = await window.testBuilding();
        const visible = () => game.root.children.some((n) => n.scale.length() > 0.1);
        game.tick(1.33);
        const open = visible();
        game.destroy();
        game.tick(0.65);
        game.destroy();
        game.tick(1.16);
        const gone = !visible();
        game.respawn();
        game.tick(0.6);
        return [open, gone, visible()];
      });
      assert.deepEqual(lifecycle, [true, true, true]);
    }
  }
  await p.locator('[data-id=windmill]').click();
  await p.locator('#timing:enabled').waitFor();
  await p.locator('#timing').press('Home');
  assert.ok((await p.locator('#cut').textContent()).includes('jump 0.0'));
  await p.locator('#timing').press('ArrowRight');
  await p.locator('#share').click();
  const shared = await p.evaluate(() => window.lastCopy);
  assert.equal(shared, base + '?model=windmill&at=0.01&frame=hit');
  await p.locator('#play').click();
  await p.waitForFunction(() => document.querySelector('#phase').textContent === 'Break');
  await p.locator('#play').click();
  assert.equal(await p.locator('#play').textContent(), 'Resume');
  await p.locator('#play').click();
  await p.waitForFunction(() => document.querySelector('#phase').textContent === 'Build');
  await p.locator('#before').click();
  await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: null }));
  await p.locator('#share').click();
  assert.equal(await p.evaluate(() => getSelection().toString()), shared.replace('hit', 'before'));
  await p.goto(url + '?model=gatehouse&at=2&frame=before');
  await p.locator('#timing:enabled').waitFor();
  assert.equal(await p.locator('#phase').textContent(), 'Before hit');
  assert.match(await p.locator('#cut').textContent(), /22\.4 cm/);
  assert.equal(await p.locator('#source').textContent(), readFileSync(root + 'shatter.mjs', 'utf8').trim());
  const fallback = await create(true);
  await fallback.goto(url);
  await fallback.getByText(/scene needs WebGL 2/).waitFor();
  assert.ok(await fallback.locator('#still').isVisible());
  assert.ok(await fallback.locator('#timing').isDisabled());
  assert.match(await fallback.locator('#code').textContent(), /shatter\(model\)/);
  assert.deepEqual(faults, []);
  console.log(
    offline ? 'Offline' : 'Hosted',
    'guide passed. Four downloads, nine layouts, pose tracking, playback, shares and fallback.',
  );
} finally {
  if (!offline) server.close();
  await browser.close();
}
