// Verify both the viewer and an actual downloaded ZIP. The second browser
// page serves only an independent three.js installation and the exported files.
import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { unzipSync } from 'three/addons/libs/fflate.module.js';

const engine = process.argv.includes('--webkit') ? webkit : chromium;
const browser = await engine.launch(
  engine === webkit ? {} : { args: ['--enable-unsafe-swiftshader', '--mute-audio'] },
);
const host = 'https://library.test/tavlei-fx/';
const origin = 'https://example.test/game/';
const mimes = {
  js: 'text/javascript',
  html: 'text/html',
  css: 'text/css',
  svg: 'image/svg+xml',
  json: 'application/json',
  glb: 'model/gltf-binary',
  png: 'image/png',
  txt: 'text/plain',
};
const errors = [];
const widths = [320, 360, 390, 430, 580, 735, 770, 771, 890, 1024, 1152, 1440];
// Use a named copy of a different GLB to catch metadata in outbound traffic,
// URLs, prompts, cached values and the downloaded code. Keep the binary intact.
const model = Buffer.from(
  readFileSync('out/guides/model-break/Models/tea-house.glb')
    .toString('latin1')
    .replace('"left_lantern"', '"local_secret"'),
  'latin1',
);
assert(model.includes('local_secret'));
const text = (b) => new TextDecoder().decode(b);
const file = (buffer = model) => ({ name: 'local_secret.glb', mimeType: 'model/gltf-binary', buffer });

async function game(zip, expected, mode) {
  const files = unzipSync(zip);
  const module = Object.keys(files).find((k) => k.startsWith('tavlei-') && k.endsWith('.mjs'));
  assert.deepEqual(Object.keys(files).sort(), ['LICENSE.txt', 'README.md', 'attachment.mjs', module]);
  for (const bytes of Object.values(files)) {
    assert.doesNotMatch(text(bytes), /local_secret|data:model\/gltf|left_lantern|\.glb["']/i);
  }
  assert(text(files['README.md']).includes(module));
  assert.equal(text(files['attachment.mjs']).trim(), expected.trim());
  const p = await browser.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('https://**/*', (r) => {
    const url = r.request().url();
    const name = url.slice(origin.length);
    if (url === origin)
      return r.fulfill({
        contentType: 'text/html',
        body:
          '<!doctype html><link rel="icon" href="data:,"><script type="importmap">' +
          JSON.stringify({
            imports: {
              three: './three.module.js',
              'three/webgpu': './three.webgpu.js',
              'three/tsl': './three.tsl.js',
              'three/addons/': './addons/',
            },
          }) +
          '</script>',
      });
    if (url.startsWith(origin)) {
      if (name === 'model.glb') return r.fulfill({ contentType: mimes.glb, body: model });
      if (Object.hasOwn(files, name))
        return r.fulfill({ contentType: mimes.js, body: Buffer.from(files[name]) });
      if (/^three\.(module|core|webgpu|tsl)\.js$/.test(name))
        return r.fulfill({ path: 'node_modules/three/build/' + name });
      if (/^addons\/(loaders\/GLTFLoader|utils\/(?:BufferGeometryUtils|SkeletonUtils))\.js$/.test(name))
        return r.fulfill({ path: name.replace('addons/', 'node_modules/three/examples/jsm/') });
    }
    errors.push('Unexpected game request ' + url.slice(0, 62));
    return r.abort();
  });
  await p.goto(origin);
  const stats = await p.evaluate(
    async ({ module, mode }) => {
      const T = await import('three');
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const { createFx, ref } = await import('./' + module);
      const { attachEffect } = await import('./attachment.mjs');
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync('model.glb');
      const scene = new T.Scene(),
        renderer = new T.WebGLRenderer();
      renderer.setSize(420, 300, false);
      const model = gltf.scene;
      model.position.set(0.3, -0.05, -0.2);
      model.rotation.y = 0.6;
      model.scale.set(1.1, 1.37, 1.08);
      scene.add(model);
      const camera = new T.PerspectiveCamera(44, 1.4, 0.01, 70);
      camera.position.set(0, 2.5, 6);
      camera.lookAt(0.1, 1, 0.1);
      const count = () => {
        let n = 0;
        model.traverse(() => n++);
        return n;
      };
      const start = count();
      const fx = await createFx({ scene, renderer, camera });
      let hit = 0,
        done = 0,
        peak = 0,
        steady = true,
        accurate = true,
        point;
      const api = {
        play(id, args) {
          point = args.at ?? args.to;
          return fx.play(id, args);
        },
        loop(id, target, args) {
          point = target;
          return fx.loop(id, target, args);
        },
        status(target, id, args) {
          point = target;
          return fx.status(target, id, args);
        },
      };
      const attached = attachEffect(model, api);
      const extra = count() - start;
      for (let round = 0; round < 2; round++) {
        const h = attached.play();
        if (mode === 'play') h.onHit(() => hit++).onDone(() => done++);
        else steady &&= attached.play() === h;
        for (let i = 0; i < 330; i++) {
          model.rotation.y += 0.001;
          if (mode !== 'play' && i === 118) attached.stop();
          fx.update(1 / 60);
          if (i % 15 === 0) {
            renderer.render(scene, camera);
            peak = Math.max(peak, renderer.info.render.calls);
          }
          if (i === 20 && ref.startsWith('projectile/missile')) {
            const anchor = scene.getObjectByName('anchor:target');
            const live = point.getWorldPosition(new T.Vector3());
            accurate &&= !!anchor && live.distanceTo(anchor.getWorldPosition(new T.Vector3())) < 0.0001;
          }
        }
      }
      attached.dispose();
      fx.dispose();
      renderer.dispose();
      return {
        hit,
        done,
        steady,
        peak,
        extra,
        accurate,
        remaining: count() - start,
        objects: scene.children.length,
        ref,
      };
    },
    { module, mode },
  );
  await p.close();
  console.log('Independent scene', stats.ref, JSON.stringify(stats));
  assert.equal(stats.remaining, 0);
  assert.equal(stats.objects, 1);
  assert(stats.extra >= 1 && stats.peak > 0 && stats.steady && stats.accurate);
  if (mode === 'play') assert.deepEqual([stats.hit, stats.done], [2, 2]);
}
async function test(search, mode, all = false) {
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    acceptDownloads: true,
    viewport: { width: 1250, height: 860 },
  });
  page.setDefaultTimeout(12500);
  let closed = false;
  page.on('pageerror', (e) => {
    console.log(e.message.slice(0, 130));
    errors.push(e.message);
  });
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && (closed || r.method() !== 'GET' || !r.url().startsWith(host)))
      errors.push('Unexpected request ' + r.url().slice(0, 100));
  });
  await page.addInitScript(() => {
    window.blocked = [];
    document.addEventListener('securitypolicyviolation', (e) => window.blocked.push(e.violatedDirective));
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (t) => {
          window.lastCopy = t;
        },
      },
    });
  });
  await page.route('https://**/*', (r) => {
    const url = r.request().url();
    if (!url.startsWith(host) || closed) return r.abort();
    let path = url.slice(host.length).split('?')[0];
    if (path.endsWith('/')) path += 'index.html';
    if (!/^[a-zA-Z0-9_./-]+$/.test(path) || path.includes('..')) return r.abort();
    const type = mimes[path.split('.').at(-1)];
    if (!type) return r.abort();
    try {
      return r.fulfill({ contentType: type, body: readFileSync(join('out', path)) });
    } catch {
      return r.fulfill({ status: 404, body: 'absent' });
    }
  });
  await page.goto(host + 'place/' + search);
  const at = (s) => page.locator(s);
  await at('#open:enabled').waitFor();
  assert.equal(await at('#play').textContent(), 'Play');
  assert.equal(await at('meta[http-equiv=Content-Security-Policy]').count(), 2);
  closed = true;
  const firstCode = await at('#code').textContent();
  if (all) {
    const pending = page.waitForEvent('download');
    await at('#zip').click();
    const example = unzipSync(readFileSync(await (await pending).path()));
    assert(readFileSync('out/guides/model-break/Models/windmill.glb').equals(example['public/model.glb']));
    assert.equal(JSON.parse(text(example['package.json'])).dependencies.three, '0.187.0');
    assert.match(text(example['main.js']), /attachEffect\(gltf\.scene, fx\)/);
    assert.equal(text(example['attachment.mjs']).trim(), firstCode.trim());
    assert.match(firstCode, /model.children\[6\].add\(target\)/);
    await at('#source').click();
    await at('[data-at=base]').click();
    await at('#swap').click();
    assert.match(await at('#code').textContent(), /model.children\[6\].add\(source\)/);
    await at('#swap').click();
    await at('#target').click();
    await at('#x').fill('0.42');
    await at('#x').press('Tab');
    assert.match(await at('#code').textContent(), /target.position.set\(0.42,/);
    await at('#play').click();
    const before = await at('#pin-b').getAttribute('style');
    await page.waitForFunction(
      (start) => document.getElementById('pin-b').getAttribute('style') !== start,
      before,
    );
    await at('#play').click();
    await at('#light').click();
    await at('#fit').click();
    assert(await at('#view').evaluate((e) => e.classList.contains('light')));
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      );
      const stats = await page.evaluate(() => {
        const c = document.querySelector('canvas'),
          r = c.getBoundingClientRect();
        return [
          document.body.scrollWidth - innerWidth,
          Math.abs(c.width - c.clientWidth),
          Math.abs(c.height - c.clientHeight),
          r.width,
          r.height,
        ];
      });
      if (!(stats[0] <= 0 && stats[1] <= 1 && stats[2] <= 1 && stats[3] > 268 && stats[4] > 277))
        throw Error('Layout ' + width + ' ' + stats.join(', '));
    }
    await at('#file').setInputFiles(file(Buffer.alloc(128)));
    await at('#note').filter({ hasText: 'Could not read' }).waitFor();
    assert.equal(await at('#kind').textContent(), 'Windmill');
  }

  await at('#file').setInputFiles(file());
  await at('#kind').filter({ hasText: 'Local model' }).waitFor();
  assert.equal(await at('#file').inputValue(), '');
  await page.evaluate(() => window.scrollTo(0, 0));
  const rect = await at('canvas').boundingBox();
  await page.mouse.click(rect.x + rect.width * 0.5, rect.y + rect.height * 0.57);
  const js = await at('#code').textContent();
  if (search.includes('event=landing')) assert.match(js, /point.getWorldPosition/);
  assert.match(js, /model.children\[\d+\].add\(/);
  if (all) {
    const px = rect.x + rect.width / 2,
      py = rect.y + rect.height * 0.55;
    await page.mouse.move(px, py);
    await page.mouse.down();
    await page.mouse.move(px + 44, py + 18, { steps: 4 });
    await page.mouse.up();
    assert.equal(await at('#code').textContent(), js);
    for (const i of [1, 2, 3, 4, 5, 0]) await at('#fx').selectOption(String(i));
  }
  await at('#task').click();
  const task = await page.evaluate(() => window.lastCopy);
  assert.match(task, /attachEffect/);
  assert.doesNotMatch(task, /local_secret/);
  await at('#copy').click();
  const content = await page.evaluate(() => window.lastCopy);
  assert.equal(content, await at('#code').textContent());
  const pending = page.waitForEvent('download');
  await at('#zip').click();
  const download = await pending;
  const bytes = readFileSync(await download.path());
  assert(!bytes.includes(model));
  assert(!/local_secret/.test(download.suggestedFilename()));
  await at('#example').click();
  await at('#kind').filter({ hasText: 'Windmill' }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.blocked), []);
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  assert.doesNotMatch(await page.locator('body').innerText(), /local_secret/);
  assert(!page.url().includes('local_secret'));
  assert.deepEqual(errors, []);
  await page.close();
  await game(bytes, content, mode);
}
try {
  await test('', 'play', true);
  await test('?fx=nova%2Fring%2Ftoon&element=ice&event=landing', 'play');
  await test('?fx=aura%2Fwings%2Frealistic&element=fire', 'loop');
  await test('?fx=status%2Fmarked%2Ftoon&element=neutral', 'status');
  assert.deepEqual(errors, []);
  console.log(
    engine.name(),
    widths.length,
    'widths, private file handling, sample ZIP and four exported projects',
  );
} finally {
  await browser.close();
}
