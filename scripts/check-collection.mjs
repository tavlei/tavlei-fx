// Run the actual archive in a browser that cannot reach any servers. Also
// extract a textured effect as a nested project, preserving its chosen palette.
import { hasDiorama } from '../examples/previews/diorama.mjs';
import { hasModel, landmarkRig, pairFor } from '../examples/previews/landmarks.mjs';
import { deviceFor, deviceRig } from '../examples/previews/devices.mjs';
import { crossingFor, crossingRig } from '../examples/previews/crossings.mjs';
import { upgradeFor, upgradeRig } from '../examples/previews/upgrades.mjs';
import { festivalFor, festivalRig } from '../examples/previews/festival.mjs';
import { patrolFor, patrolRig } from '../examples/previews/patrol.mjs';
import { sentryFor, sentryRig } from '../examples/previews/sentries.mjs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AnimationMixer, LoopOnce, Texture, Vector3 } from 'three';
import { switchFor, switchRig } from '../examples/previews/switches.mjs';
import { caravanFor, caravanRig } from '../examples/previews/caravan.mjs';
import { revealFor, revealRig } from '../examples/previews/reveals.mjs';
import { Quaternion, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three';
import { treeFor } from '../examples/previews/woodcut.mjs';
import { wildlifeFor } from '../examples/previews/wildlife.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import { mkdtempSync, rmSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const archive = process.argv[2] ?? 'out/Tavlei-FX-Studies.zip';
const entries = unzipSync(readFileSync(archive));
const rows = JSON.parse(readFileSync(join(process.argv[3] ?? 'out/preview', 'index.json'), 'utf8'));
const prefix = 'Tavlei-FX-Studies/';
const pick =
  rows.find((r) => r.hasMesh && r.elements.length > 1) ?? rows.find((r) => r.elements.length > 1) ?? rows[0];
assert.ok(pick);
const tmp = mkdtempSync(join(tmpdir(), 'FX offline '));
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  for (const [name, bytes] of Object.entries(entries)) {
    assert.ok(name.startsWith(prefix) && !name.includes('..') && /^[\w./-]+$/.test(name), name);
    const dest = resolve(tmp, name);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, bytes);
  }
  const ctx = await browser.newContext({
    offline: true,
    acceptDownloads: true,
    reducedMotion: 'reduce',
    viewport: { width: 1032, height: 818 },
  });
  const p = await ctx.newPage(),
    errors = [];
  ctx.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('Network ' + r.url().slice(0, 150));
  });
  ctx.on('page', (page) => page.on('pageerror', (e) => errors.push(e.message)));
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().startsWith('Displaying the recorded'))
      errors.push(m.text().slice(0, 220));
  });
  p.setDefaultTimeout(14000);
  await p.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }),
  );
  const start = pathToFileURL(join(tmp, prefix, 'Open.html')).href;
  await p.goto(start);
  const ready = async () => {
    await p.waitForSelector('#loading[hidden]', { state: 'attached' });
    assert.deepEqual(errors, []);
    assert.equal(await p.locator('#play').isVisible(), true);
    assert.equal(await p.locator('#recording').isVisible(), false);
  };
  await ready();
  const count = await p.locator('#cards button').count();
  // A large offline library should only parse the selected definition and
  // its dependencies. The nested Vite project loads on demand.
  const status = () =>
    p.evaluate(() => {
      const entries = Object.entries(globalThis.TavleiCollection);
      const loaded = entries.filter(([k, v]) => k.startsWith('data/') && typeof v === 'string');
      return {
        definitions: loaded.length,
        kitReady: entries.some(([k, v]) => k.startsWith('kit/') && typeof v === 'string'),
      };
    });
  assert.deepEqual(await status(), { definitions: 1, kitReady: false });
  assert.ok(entries[prefix + 'assets/collection.js'].length < 2 * 1024 * 1024);
  assert.equal(count, rows.length);
  // Archives created before deferred loading identify cards by the original image URL.
  const cardFor = (slug) =>
    'button[data-study="' + slug + '"],button:not([data-study]):has(img[src="thumbs/' + slug + '.png"])';
  const focus = async (row) => {
    await p.locator(cardFor(row.slug)).click();
    await ready();
    assert.equal(await p.getAttribute('#source', 'href'), row.source);
    assert.equal(await p.inputValue('#palette'), row.element);
  };
  if (rows.length >= 4) {
    await p.evaluate((selectors) => {
      for (const selector of selectors) document.querySelector(selector).click();
    }, [rows[1].slug, rows[2].slug, rows[1].slug, rows[3].slug].map(cardFor));
    await ready();
    assert.equal(await p.getAttribute('#source', 'href'), rows[3].source);
  }
  const diorama = rows.find(hasDiorama);
  if (diorama) {
    await focus(diorama);
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#model')]);
    const file = readFileSync(await download.path());
    assert.equal(file.toString('ascii', 0, 4), 'glTF');
    assert.equal(file.readUInt32LE(8), file.length);
    const doc = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
    assert.equal(doc.asset.extras.effect, diorama.slug);
    assert.equal(doc.animations[0].channels.length, 2);
    assert.ok(!(await status()).kitReady);
    const other = rows.find((row) => !hasModel(row));
    if (other) {
      await focus(other);
      assert.ok(await p.locator('#model').isHidden());
    }
  }
  assert.ok(await p.locator('#get-all').isHidden());
  const models = new Map();
  for (const row of rows.filter(pairFor)) {
    const pair = pairFor(row);
    await focus(row);
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#model')]);
    const file = readFileSync(await download.path());
    assert.equal(file.toString('ascii', 0, 4), 'glTF');
    assert.equal(file.readUInt32LE(8), file.length);
    const doc = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
    assert.deepEqual(doc.asset.extras.effects, [pair.build, pair.break]);
    assert.deepEqual(
      doc.animations.map((clip) => clip.name),
      ['Build', 'Idle', 'Break'],
    );
    assert.ok(doc.animations.every((clip) => clip.channels.length === doc.nodes.length * 3));
    assert.ok(file.equals(entries[prefix + 'Models/' + pair.name + '.glb']));
    if (models.has(pair.name)) assert.ok(file.equals(models.get(pair.name)));
    else {
      if (pair.family === 'seafront') checkSeafront(file, doc, pair, process.argv[3] ?? 'out/preview');
      models.set(pair.name, file);
    }
  }
  for (const row of rows.filter((r) => treeFor(r) || revealFor(r) || caravanFor(r) || switchFor(r))) {
    const tree = treeFor(row);
    const building = caravanFor(row);
    const mechanism = switchFor(row);
    const item = tree ?? building ?? mechanism ?? revealFor(row);
    await focus(row);
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#model')]);
    const file = readFileSync(await download.path());
    assert.equal(download.suggestedFilename(), 'tavlei-' + item.name + '.glb');
    assert.equal(file.toString('ascii', 0, 4), 'glTF');
    assert.equal(file.readUInt32LE(8), file.length);
    assert.ok(file.equals(entries[prefix + 'Models/' + item.name + '.glb']));
    const doc = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
    const fx = JSON.parse(readFileSync(join(process.argv[3] ?? 'out/preview', 'data', row.slug + '.json')));
    const parts = fx.emitters.filter((e) => e.id.startsWith('part_'));
    assert.deepEqual(doc.asset.extras.effects, [item.slug]);
    assert.deepEqual(
      doc.nodes.map((n) => n.name),
      parts.map((e) => e.id.slice(5)),
    );
    assert.equal(doc.images.length, 1);
    assert.equal(doc.meshes.length, new Set(parts.map((e) => e.render.mesh.file)).size);
    assert.deepEqual(
      doc.animations.map((c) => c.name),
      mechanism ? ['Activate', 'Reset'] : building ? ['Deploy', 'Pack'] : [tree ? 'Fell' : 'Open'],
    );
    const [clip, reverse] = doc.animations;
    for (const action of doc.animations) assert.equal(action.channels.length, parts.length * 3);
    const event = (id) => fx.emitters.find((e) => e.id === id).bursts[0].time;
    assert.deepEqual(
      clip.extras.events,
      mechanism
        ? { touch: event('touch'), trigger: event('trigger'), ready: event('ready') }
        : building
          ? { release: event('release'), brace: event('brace'), ready: event('ready') }
          : tree
            ? { cut: event('chips_0'), brush: event('contact_0'), land: event('contact_1') }
            : { unlock: event('unlock'), release: event('release'), accent: event('accent') },
    );

    const seconds = fx.phases[0].end;
    if (building || mechanism) {
      const backwards = (id) => Number((seconds - event(id)).toFixed(7));
      assert.deepEqual(
        reverse.extras.events,
        mechanism
          ? {
              retract: backwards('ready'),
              release: backwards('trigger'),
              idle: backwards('touch'),
            }
          : {
              close: backwards('ready'),
              fold: backwards('brace'),
              packed: backwards('release'),
            },
      );
    }
    const start = 28 + file.readUInt32LE(12);
    const floats = (index) => {
      const a = doc.accessors[index],
        view = doc.bufferViews[a.bufferView];
      assert.equal(a.componentType, 5126);
      return new Float32Array(
        file.buffer,
        file.byteOffset + start + view.byteOffset + (a.byteOffset ?? 0),
        a.count * { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type],
      );
    };
    // Test the exported quaternion interpolation between keys as well.
    // A fast tumbling coin can agree exactly at every key and still tip
    // too early in a game playing the clip at a higher refresh rate.
    if (!tree) {
      const readRig = mechanism ? switchRig : building ? caravanRig : revealRig;
      const { models } = readRig(item, fx);
      for (const { sampler, target } of clip.channels) {
        if (target.path !== 'rotation') continue;
        const { input, output } = clip.samplers[sampler];
        const model = models[target.node];
        const track = new QuaternionKeyframeTrack(model.name, floats(input), floats(output));
        const interpolate = track.createInterpolant();
        const q = new Quaternion();
        for (let i = 0; i <= Math.round(240 * seconds); i++) {
          const t = Math.min(seconds, i / 240);
          q.fromArray(interpolate.evaluate(t)).normalize();
          const error = (q.angleTo(model.pose(t / seconds).rotation.normalize()) * 180) / Math.PI;
          assert.ok(error < 0.05, item.name + '/' + model.name + ' at ' + t + 's: ' + error + ' degrees');
        }
      }
    }
    if (building || mechanism) {
      // Check both directions at every key. The hanging stars use three
      // different sizes. Mesh reuse must not erase their individual scales.
      for (const { sampler, target } of clip.channels) {
        const back = reverse.channels.find(
          (c) => c.target.path === target.path && c.target.node === target.node,
        );
        const forward = clip.samplers[sampler];
        const pack = reverse.samplers[back.sampler];
        const a = floats(forward.input),
          b = floats(pack.input);
        const v = floats(forward.output),
          w = floats(pack.output);
        const d = target.path === 'rotation' ? 4 : 3;
        assert.equal(a.length, b.length);
        assert.equal(v.length, w.length);
        for (let i = 0; i < a.length; i++) {
          const j = a.length - 1 - i;
          assert.ok(Math.abs(a[i] + b[j] - seconds) < 1e-6);
          if (i) assert.ok(b[i] > b[i - 1]);
          if (d === 4) {
            const first = new Quaternion().fromArray(v, d * i).normalize();
            const second = new Quaternion().fromArray(w, d * j).normalize();
            assert.ok(first.angleTo(second) < 0.00001);
          } else {
            for (let k = 0; k < d; k++) {
              assert.ok(Math.abs(v[d * i + k] - w[d * j + k]) < 1e-6);
              if (target.path === 'scale') assert.equal(v[d * i + k], Math.fround(parts[target.node].size));
            }
          }
        }
      }
    }
    // Re-read the binary tracks instead of comparing the two exporters
    // alone. The clip must hit each authored translation at its own time.
    for (const { sampler, target } of clip.channels) {
      if (target.path !== 'translation') continue;
      const { input, output } = clip.samplers[sampler];
      const times = floats(input),
        values = floats(output);
      assert.equal(times[0], 0);
      assert.equal(times.at(-1), Math.fround(seconds));
      for (let k = 1; k < times.length; k++) assert.ok(times[k] > times[k - 1]);
      for (const [axis, curve] of parts[target.node].offsetOverPhase.entries()) {
        for (const [u, value] of curve) {
          const i = times.indexOf(Math.fround(u * seconds));
          assert.ok(i >= 0);
          assert.ok(Math.abs(values[3 * i + axis] - value) < 1e-6);
        }
      }
    }
  }
  for (const row of rows.filter(
    (r) => sentryFor(r) || patrolFor(r) || festivalFor(r) || upgradeFor(r) || crossingFor(r) || deviceFor(r),
  )) {
    const item =
      sentryFor(row) ??
      patrolFor(row) ??
      festivalFor(row) ??
      upgradeFor(row) ??
      crossingFor(row) ??
      deviceFor(row);
    await focus(row);
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#model')]);
    const file = readFileSync(await download.path());
    assert.equal(download.suggestedFilename(), 'tavlei-' + item.name + '.glb');
    assert.ok(file.equals(entries[prefix + 'Models/' + item.name + '.glb']));
    assert.ok((await p.innerText('#export-status')).includes(item.socket.name));
    const fx = JSON.parse(
      readFileSync(join(process.argv[3] ?? 'out/preview', 'data', item.slug + '.json'), 'utf8'),
    );
    await checkSocket(file, item, fx);
  }
  for (const row of rows.filter(wildlifeFor)) {
    const animal = wildlifeFor(row);
    await focus(row);
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('#model')]);
    const file = readFileSync(await download.path());
    assert.equal(download.suggestedFilename(), 'tavlei-' + animal.name + '.glb');
    assert.equal(file.toString('ascii', 0, 4), 'glTF');
    assert.equal(file.readUInt32LE(8), file.length);
    assert.ok(file.equals(entries[prefix + 'Models/' + animal.name + '.glb']));
    const doc = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
    assert.deepEqual(doc.asset.extras.effects, [animal.slug]);
    assert.equal(doc.nodes.length, 5 * animal.count);
    assert.equal(doc.meshes.length, 5);
    assert.equal(doc.images.length, 1);
    assert.deepEqual(
      doc.animations.map((clip) => clip.name),
      ['Takeoff', 'Fly'],
    );
    assert.ok(doc.animations.every((clip) => clip.channels.length === doc.nodes.length * 3));
    // Inspect actual sampler outputs in the downloaded GLB. Loop endpoints
    // must coincide and Fly must leave exactly the leader visible.
    const start = 28 + file.readUInt32LE(12);
    const loop = doc.animations[1];
    for (const { sampler, target } of loop.channels) {
      const accessor = doc.accessors[loop.samplers[sampler].output];
      const view = doc.bufferViews[accessor.bufferView];
      assert.equal(accessor.componentType, 5126);
      const offset = start + view.byteOffset + (accessor.byteOffset ?? 0);
      const bytes = target.path === 'rotation' ? 16 : 12;
      const first = file.subarray(offset, offset + bytes);
      const end = offset + bytes * accessor.count;
      assert.ok(accessor.count > 2 && end <= file.length);
      assert.ok(first.equals(file.subarray(end - bytes, end)));
      if (target.path === 'scale') {
        const scale = doc.nodes[target.node].name.startsWith('flier_0_') ? 1 : 0;
        for (let i = offset; i < end; i += 4) assert.equal(file.readFloatLE(i), scale);
      }
    }
    assert.match(await p.innerText('#export-status'), /Takeoff.*Fly/);
  }
  if (process.argv.includes('--all')) {
    for (const [index, row] of rows.entries()) {
      await focus(row);
      if ((index + 1) % 100 === 0) console.log('Checked offline studies', index + 1);
      for (const palette of row.elements) {
        if (palette === row.element) continue;
        await p.selectOption('#palette', palette);
        await ready();
        assert.equal(await p.inputValue('#palette'), palette);
      }
    }
  } else {
    for (const row of new Set([
      rows.at(-1),
      rows.find((r) => r.hasMesh),
      rows.find((r) => r.lifecycle === 'compound'),
    ]))
      if (row) await focus(row);
  }
  await focus(pick);
  const tint = pick.elements.find((x) => x !== pick.element) ?? pick.element;
  if (tint !== pick.element) await p.selectOption('#palette', tint);
  await ready();
  await p.click('#share');
  const share = new URL(await p.inputValue('#link'));
  assert.equal(share.origin, 'https://tavlei.github.io');
  assert.equal(share.pathname, '/tavlei-fx/preview/');
  assert.equal(share.searchParams.get('fx'), pick.slug);
  assert.equal(share.searchParams.get('element') ?? pick.element, tint);
  for (const width of [320, 391, 905, 1176]) {
    await p.setViewportSize({ width, height: 861 });
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
  }
  // Old release ZIPs lack the single-file template. Exercise it when present.
  if (await p.locator('#integration').count()) {
    assert.ok(await p.locator('#get-module').isVisible());
    await p.click('#copy-module-task');
    await p.locator('#module-fallback').waitFor();
    const task = await p.inputValue('#module-fallback');
    const [module] = await Promise.all([p.waitForEvent('download'), p.click('#get-module')]);
    const code = readFileSync(await module.path(), 'utf8');
    assert.ok(task.includes(module.suggestedFilename()));
    assert.ok(task.includes(pick.slug.split('/').slice(0, 2).join('/') + ':' + tint));
    assert.ok(code.includes(module.suggestedFilename()));
    assert.ok(code.includes('study in review'));
    assert.deepEqual(errors, []);
    await p.click('#language');
    assert.equal(await p.locator('html').getAttribute('lang'), 'ru');
    assert.equal(await p.textContent('#get-module'), 'Скачать .mjs');
    await p.click('#language');
  }
  if (process.env.CAPTURE_PREVIEW) await p.screenshot({ path: 'out/offline.jpg', type: 'jpeg', quality: 85 });
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('#download')]);
  assert.ok((await status()).kitReady);
  const files = unzipSync(readFileSync(await download.path()));
  const folder = download.suggestedFilename().slice(0, -4) + '/';
  const html = files[folder + 'Play.html'];
  const fx = JSON.parse(strFromU8(files[folder + 'effect.json']));
  assert.equal(fx.id + '/' + fx.style, pick.slug);
  assert.ok(html);
  writeFileSync(join(tmp, 'Play.html'), html);
  const nested = await ctx.newPage();
  await nested.goto(pathToFileURL(join(tmp, 'Play.html')).href);
  await nested.locator('#scene').waitFor();
  assert.equal(await nested.inputValue('#element'), tint);
  await nested.close();
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args);
    };
  });
  await p.goto(start);
  await p.locator('#recording').waitFor();
  assert.ok(await p.locator('#recording').evaluate((n) => n.decode().then(() => n.naturalWidth)));
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.click('#next');
  await p.waitForFunction(() => document.getElementById('recording').src.endsWith('.gif'));
  assert.ok(await p.locator('#recording').evaluate((n) => n.decode().then(() => n.naturalWidth)));
  assert.deepEqual(errors, []);
  console.log(
    'Passed offline collection, public links, still and animated fallback, nested ZIP and palette',
    count,
    pick.slug,
    tint,
    process.argv.includes('--all') ? 'all palettes' : 'sample',
  );
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}

// The two playable effects must resolve to identical models. Verify
// the exported file independently of the animation mixer in the viewer.
function checkSeafront(file, doc, pair, root) {
  const load = (slug) => JSON.parse(readFileSync(join(root, 'data', slug + '.json')));
  const a = load(pair.build),
    b = load(pair.break);
  const { up, down } = landmarkRig(pair, a, b);
  const [build, idle, breakup] = doc.animations;
  assert.deepEqual(
    doc.nodes.map((n) => n.name),
    pair.pieces,
  );
  assert.equal(doc.meshes.length, new Set(up.map((m) => m.mesh)).size);
  assert.equal(doc.images.length, 2);
  const event = (fx, id) => fx.emitters.find((e) => e.id === id).bursts[0].time;
  assert.deepEqual(build.extras.events, { seal: event(a, 'seal'), ready: up[0].seconds });
  assert.deepEqual(breakup.extras.events, { crack: event(b, 'crack'), clear: down[0].seconds });
  const data = 28 + file.readUInt32LE(12);
  const floats = (index) => {
    const attr = doc.accessors[index],
      view = doc.bufferViews[attr.bufferView];
    assert.equal(attr.componentType, 5126);
    return new Float32Array(
      file.buffer,
      file.byteOffset + data + view.byteOffset + (attr.byteOffset ?? 0),
      attr.count * { SCALAR: 1, VEC3: 3, VEC4: 4 }[attr.type],
    );
  };
  const close = (actual, expected) => actual.every((v, i) => Math.abs(v - expected[i]) < 0.00001);
  let moving = false;
  for (const clip of [build, idle, breakup]) {
    const models = clip === build ? up : down;
    const seconds = clip === idle ? 4 : models[0].seconds;
    for (const { sampler, target } of clip.channels) {
      const keys = clip.samplers[sampler];
      const ts = floats(keys.input),
        values = floats(keys.output);
      assert.equal(ts[0], 0);
      assert.ok(ts.every((t, i) => !i || t > ts[i - 1]) && Math.abs(ts.at(-1) - seconds) < 0.00001);
      const rest = doc.nodes[target.node][target.path],
        n = rest.length;
      if (clip !== build) assert.ok(close(values.slice(0, n), rest));
      if (clip !== breakup) assert.ok(close(values.slice(-n), rest));
      if (clip === idle) {
        moving ||= values.some((v, i) => Math.abs(v - rest[i % n]) > 0.0005);
        continue;
      }
      const model = models[target.node],
        rotation = target.path === 'rotation';
      const Track = rotation ? QuaternionKeyframeTrack : VectorKeyframeTrack;
      const sample = new Track(model.name, ts, values).createInterpolant();
      for (let f = 0; f <= Math.ceil(240 * seconds); f++) {
        const time = Math.min(f / 240, seconds),
          raw = sample.evaluate(time);
        const ref = model.pose(time / seconds)[target.path];
        const error = rotation
          ? (new Quaternion().fromArray(raw).normalize().angleTo(ref.normalize()) * 180) / Math.PI
          : 0;
        assert.ok(
          rotation ? error < 0.05 : close(raw, ref),
          pair.name + '/' + model.name + ' ' + target.path + ' at ' + time + 's',
        );
      }
    }
  }
  assert.ok(moving, pair.name + ' needs an animated idle');
}

// Load the binary clips back into a game scene. Exercise the top-level
// transform too so a local offset cannot accidentally pass as a world point.
async function checkSocket(file, item, fx) {
  const tower = item.socket.name === 'muzzle';
  const stall = item.socket.name === 'pickup';
  const building = item.socket.name === 'power_socket';
  const crossing = item.socket.name === 'landing';
  const trap = item.socket.name === 'contact';
  const rig = trap
    ? deviceRig(item, fx)
    : crossing
      ? crossingRig(item, fx)
      : building
        ? upgradeRig(item, fx)
        : stall
          ? festivalRig(item, fx)
          : tower
            ? sentryRig(item, fx)
            : patrolRig(item, fx);
  const span = rig.models[0].seconds;
  const {
    warning,
    arm,
    hit,
    signal,
    depart,
    arrive,
    built,
    unlock,
    power,
    settled,
    cook,
    ready,
    collect,
    reset,
    armed,
    release,
    accent,
    recovered,
  } = rig.events;
  const cue = trap
    ? 'hit'
    : crossing
      ? 'arrive'
      : building
        ? 'power'
        : stall
          ? 'collect'
          : tower
            ? 'release'
            : 'contact';
  const rest = trap || crossing ? 0 : building || stall ? built : tower ? armed : recovered;
  const diff = (t, s) => +(t - s).toFixed(7);
  const end = (t) => diff(span, t);
  const clips = trap
    ? [
        { name: 'Trigger', start: 0, duration: span, events: { warning, arm, hit, ready } },
        { name: 'Arm', start: 0, duration: arm, events: { warning, arm } },
        { name: 'Strike', start: arm, duration: end(arm), events: { hit: diff(hit, arm), ready: end(arm) } },
        { name: 'Cancel', start: arm, duration: arm, reverse: true, events: { ready: arm } },
      ]
    : crossing
      ? [
          {
            name: item.ride ? 'Ride' : 'Deploy',
            start: 0,
            duration: span,
            events: { signal, depart, arrive, ready },
          },
          {
            name: item.ride ? 'Return' : 'Retract',
            start: span,
            duration: span,
            reverse: true,
            events: { signal: end(ready), depart: end(arrive), arrive: end(depart), ready: end(signal) },
          },
        ]
      : building
        ? [
            { name: 'Build', start: 0, duration: built, events: { built } },
            {
              name: 'Upgrade',
              start: built,
              duration: end(built),
              events: {
                unlock: diff(unlock, built),
                ready: diff(ready, built),
                power: diff(power, built),
                settled: diff(settled, built),
              },
            },
          ]
        : stall
          ? [
              { name: 'Build', start: 0, duration: built, events: { built } },
              {
                name: 'Cook',
                start: built,
                duration: diff(ready, built),
                events: { cook: diff(cook, built), ready: diff(ready, built) },
              },
              {
                name: 'Serve',
                start: ready,
                duration: end(ready),
                events: { collect: diff(collect, ready), reset: diff(reset, ready) },
              },
            ]
          : tower
            ? [
                { name: 'Build', start: 0, duration: armed, events: { armed } },
                {
                  name: 'Fire',
                  start: armed,
                  duration: end(armed),
                  events: { release: diff(release, armed), ready: end(armed) },
                },
              ]
            : [
                {
                  name: 'Patrol',
                  start: recovered,
                  duration: end(recovered),
                  events: { loop: end(recovered) },
                },
                { name: 'Hit', start: 0, duration: recovered, events: { contact: 0, accent, recovered } },
              ];
  // Texture bytes have already been loaded by the offline browser. Only
  // the animation and node hierarchy are needed for this CPU probe.
  const loader = new GLTFLoader().register(() => ({
    name: 'cpu-only',
    loadTexture: () => Promise.resolve(new Texture()),
  }));
  const { scene, animations } = await loader.parseAsync(Uint8Array.from(file).buffer, '');
  assert.deepEqual(
    animations.map((c) => c.name),
    clips.map((c) => c.name),
  );
  const socket = scene.getObjectByName(item.socket.name);
  assert.equal(socket.parent.name, item.socket.parent);
  const point = fx.emitters.find((e) => e.id === cue).offsetOverPhase.map((curve) => curve[0][1]);
  scene.position.set(1.86, 1.62, -3.509);
  scene.rotation.y = 0.602;
  scene.scale.setScalar(0.83);
  const mixer = new AnimationMixer(scene);
  const vec = new Vector3();
  const close = (actual, expected) =>
    assert.ok(vec.fromArray(expected).distanceTo(actual) < 0.000012, item.name);
  const inspect = (seconds) => {
    for (const part of rig.models) {
      const node = scene.getObjectByName(part.name),
        pose = part.pose(seconds / span);
      close(node.position, pose.translation);
      close(node.scale, pose.scale);
      const angle = node.quaternion.clone().normalize().angleTo(pose.rotation.normalize());
      assert.ok(angle < (0.05 * Math.PI) / 180, item.name + ' ' + part.name + ' at ' + seconds + 's');
    }
  };
  inspect(rest);
  for (const [i, clip] of animations.entries()) {
    const { start, duration, events } = clips[i];
    assert.ok(Math.abs(clip.duration - duration) < 1e-6);
    assert.deepEqual(clip.userData.events, events);
    for (const track of clip.tracks) {
      assert.equal(track.times[0], 0);
      assert.equal(track.times.at(-1), Math.fround(duration));
      assert.ok(track.times.every((t, i, a) => i === 0 || t > a[i - 1]));
    }
    const action = mixer.clipAction(clip);
    action.setLoop(LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
    let shots = 0;
    const times = new Set([0, duration, ...Object.values(clip.userData.events)]);
    for (let f = 0; f < duration * 120; f++) times.add(f / 120);
    for (const t of [...times].sort((a, b) => a - b)) {
      mixer.setTime(t);
      inspect(clips[i].reverse ? start - t : start + t);
      if (t === events[cue]) {
        const at = clips[i].reverse
          ? fx.emitters.find((e) => e.id === 'depart').offsetOverPhase.map((curve) => curve[0][1])
          : point;
        const local = new Vector3(...at);
        if (clips[i].reverse) local.y -= 0.031 * rig.models[0].pose(0).scale[0];
        const expected = scene.localToWorld(local);
        assert.ok(socket.getWorldPosition(new Vector3()).distanceTo(expected) < 0.00001);
        shots++;
      }
    }
    assert.equal(shots, Object.hasOwn(events, cue) ? 1 : 0);
    mixer.stopAllAction();
  }
  mixer.uncacheRoot(scene);
}
