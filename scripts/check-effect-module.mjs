// Serve the downloaded ES module and the game's existing Three install alone.
// Usage: node scripts/check-effect-module.mjs [out/catalog] [out/preview] [--webkit]
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, webkit } from 'playwright';

const [catalog = 'out/catalog', preview] = process.argv.slice(2).filter((s) => s !== '--webkit');
const engine = process.argv.includes('--webkit') ? webkit : chromium;
const browser = await engine.launch(
  engine === chromium ? { args: ['--mute-audio', '--enable-unsafe-swiftshader'] } : {},
);
const origin = 'https://fixture.invalid/game/';
const imports = {
  three: './three.module.js',
  'three/webgpu': './three.webgpu.js',
  'three/tsl': './three.tsl.js',
};
const cases = [
  [catalog, 'en/effects/shield/dome/?style=toon&element=arcane', 'shield/dome:arcane'],
  [catalog, 'en/effects/nova/shard/?style=toon&element=ice', 'nova/shard:ice'],
  [catalog, 'ru/effects/projectile/missile/?style=toon&element=fire&event=launch', 'projectile/missile:fire'],
];
if (preview) cases.push([preview, '?set=Reveals&fx=spawn%2Fcoin_coffer%2Ftoon', 'spawn/coin_coffer:holy']);
try {
  for (const [dir, pagePath, expected] of cases) {
    const context = await browser.newContext({ acceptDownloads: true, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.setDefaultTimeout(16000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const base = 'https://tavlei.test/tavlei-fx/' + (dir === catalog ? 'catalog/' : 'preview/');
    await page.route(base + '**', (route) => {
      const path = route.request().url().slice(base.length).split('?')[0];
      assert.match(path, /^[a-zA-Z0-9_./-]*$/);
      assert.ok(!path.includes('..'));
      return route.fulfill({ path: join(dir, !path || path.endsWith('/') ? path + 'index.html' : path) });
    });
    await page.goto(base + pagePath);
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#get-module')]);
    const bytes = readFileSync(await download.path());
    const game = await context.newPage();
    game.on('pageerror', (e) => errors.push(e.message));
    await game.route('**/*', (route) => {
      const url = route.request().url();
      const file = url.slice(origin.length);
      if (url === origin)
        return route.fulfill({
          contentType: 'text/html',
          body:
            '<!doctype html><link rel="icon" href="data:,"><script type="importmap">' +
            JSON.stringify({ imports }) +
            '</script>',
        });
      if (url === origin + 'effect.mjs')
        return route.fulfill({ body: bytes, contentType: 'text/javascript' });
      if (url.startsWith(origin) && /^three\.(core|module|webgpu|tsl)\.js$/.test(file))
        return route.fulfill({ path: 'node_modules/three/build/' + file });
      errors.push('Unexpected request ' + url.slice(0, 100));
      return route.abort();
    });
    await game.goto(origin);
    const result = await game.evaluate(async () => {
      const { Scene, WebGLRenderer, PerspectiveCamera, DefaultLoadingManager } = await import('three');
      const renderer = new WebGLRenderer();
      const scene = new Scene();
      const camera = new PerspectiveCamera(50, 1, 0.01, 100);
      camera.position.set(1, 2.5, 5);
      camera.lookAt(0, 0.5, 0);
      let loaderCalls = 0;
      DefaultLoadingManager.setURLModifier((url) => {
        loaderCalls++;
        return url;
      });
      const { createFx, ref, provenance } = await import('./effect.mjs');
      let finished = 0,
        hits = 0,
        visible = 0;
      const fx = await createFx({ scene, camera, renderer });
      for (let round = 0; round < 2; round++) {
        if (ref.startsWith('shield/')) {
          const loop = fx.loop(ref, [0, 0, 0]);
          for (let i = 0; i < 120; i++) {
            if (i === 60 || i === 84) loop.proc();
            fx.update(1 / 60);
          }
          renderer.render(scene, camera);
          if (scene.children.filter((o) => o.name.startsWith('fx:')).length !== 1)
            throw Error('Expected a single shield');
          if (renderer.info.render.calls) visible++;
          loop.stop();
          loop.proc();
          for (let i = 0; i < 180; i++) fx.update(1 / 60);
          if (loop.done) finished++;
          continue;
        }
        const args = ref.startsWith('projectile/') ? { from: [-1, 1, 0], to: [1, 1, 0] } : { at: [0, 0, 0] };
        fx.play(ref, args)
          .onHit(() => hits++)
          .onDone(() => finished++);
        let peak = 0;
        for (let i = 0; i < 300; i++) {
          fx.update(1 / 60);
          if (i % 10 === 5) {
            renderer.render(scene, camera);
            peak = Math.max(peak, renderer.info.render.calls);
          }
        }
        if (peak) visible++;
      }
      fx.dispose();
      renderer.dispose();
      const used = loaderCalls;
      DefaultLoadingManager.resolveURL('game.png');
      return {
        ref,
        credits: Object.keys(provenance).length,
        finished,
        hits,
        visible,
        used,
        loaderCalls,
        left: scene.children.length,
      };
    });
    assert.equal(result.ref, expected);
    assert.equal(result.finished, 2);
    assert.equal(result.visible, 2);
    assert.equal(result.left, 0);
    assert.equal(result.used, 0);
    assert.equal(result.loaderCalls, 1);
    if (expected.startsWith('projectile/')) assert.equal(result.hits, 2);
    else if (!expected.startsWith('shield/')) assert.ok(result.credits > 0);
    assert.deepEqual(errors, []);
    console.log(engine.name(), result.ref, 'two plays, loader isolation and cleanup passed');
    await context.close();
  }
} finally {
  await browser.close();
}
