import { readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const root = resolve(process.argv[2]);
// Catch a regression where the default registry keeps every authored effect in the bundle.
const assets = resolve(root, 'dist/assets');
const code = readdirSync(assets).filter(name => name.endsWith('.js'))
  .map(name => readFileSync(resolve(assets, name), 'utf8')).join('\n');
assert.ok(code.includes('vortex/black_hole/realistic'), 'missing Singularity definition');
assert.ok(!code.includes('aoe/acid_rain/toon'), 'unrelated catalogue data in the Singularity bundle');
const require = createRequire(resolve(root, 'package.json'));
const { preview, createServer } = await import(pathToFileURL(require.resolve('vite')).href);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const dev of [false, true]) {
    const opt = {host: '127.0.0.1', port: 0};
    const options = {root, base: '/demo/', server: opt, preview: opt};
    const server = dev ? await createServer(options) : await preview(options);
    try {
      if (dev) await server.listen();
      const p = await browser.newPage({viewport: {width: 390, height: 700}});
      const errors = [], images = new Set();
      p.on('pageerror', e => errors.push(e.message));
      p.on('response', r => {
        if (r.status() >= 400) errors.push(r.url());
        if (r.url().endsWith('.png') && r.headers()['content-type'] === 'image/png') images.add(r.url());
      });
      await p.goto(server.resolvedUrls.local[0]);
      const lit = () => {
        const canvas = document.querySelector('canvas'), gl = canvas.getContext('webgl2');
        return new Promise(done => requestAnimationFrame(() => {
          const data = new Uint8Array(180*180*4);
          gl.readPixels(105, 260, 180, 180, gl.RGBA, gl.UNSIGNED_BYTE, data);
          done(data.filter((v, i) => i%4 !== 3 && v > 50).length);
        }));
      };
      for (let i=0; i<2; i++) {
        if (i) await p.locator('#replay').click();
        await p.waitForFunction(() => document.querySelector('canvas').width === 390);
        await p.waitForTimeout(1700);
        const count = await p.evaluate(lit);
        console.log(dev ? 'dev' : 'production', i, count, images.size, errors);
        assert.equal(new URL(p.url()).pathname, '/demo/');
        assert.ok(count > 100);
        await p.locator('#stop').click();
        await p.waitForTimeout(3200);
        assert.equal(await p.evaluate(lit), 0);
      }
      assert.equal(images.size, 3);
      assert.deepEqual(errors, []);
      await p.close();
    } finally { await server.close(); }
  }
} finally { await browser.close(); }
