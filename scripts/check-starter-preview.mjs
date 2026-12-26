// Run with paths to one or more standalone projects built with npm run build -- --base /demo/.
import { chromium } from 'playwright';
import { preview } from 'vite';
import { resolve, sep } from 'node:path';
import { globSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const projects = process.argv.slice(2);
assert.ok(projects.length, 'Pass at least one built starter directory');
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  for (const dir of projects) {
    const root = resolve(dir);
    const dist = resolve(root, 'dist');
    const expected = new Set();
    JSON.parse(readFileSync(resolve(root, 'effects.json'), 'utf8'), (key, value) => {
      if (key === 'file' && typeof value === 'string' && value.endsWith('.png')) {
        expected.add('/demo/assets/' + value);
      }
      return value;
    });
    const emitted = new Set(globSync('assets/**/*.png', { cwd: dist })
      .map(file => '/demo/' + file.split(sep).join('/')));
    assert.deepEqual(emitted, expected, 'Production PNGs must match the selected definitions');
    const server = await preview({
      root, base: '/demo/', configFile: false, appType: 'mpa', preview: { host: '127.0.0.1', port: 0 },
    });
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 700 }, reducedMotion: 'reduce' });
      const errors = [], loaded = new Set();
      page.on('pageerror', e => errors.push(e.message));
      page.on('requestfailed', r => errors.push(r.url()));
      page.on('response', r => {
        if (r.status() >= 400) errors.push(r.url());
        if (r.headers()['content-type'] === 'image/png') loaded.add(new URL(r.url()).pathname);
      });
      await page.goto(server.resolvedUrls.local[0]);
      const name = await page.title();
      assert.equal(new URL(page.url()).pathname, '/demo/');
      for (const action of ['Play', 'Replay']) {
        await page.getByRole('button', { name: action, exact: true }).click();
        await page.waitForFunction(() => !document.querySelector('#pause').disabled);
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
        // Read after the render callback, before the browser discards the drawing buffer.
        await page.waitForFunction(() => {
          const canvas = document.querySelector('canvas');
          const gl = canvas.getContext('webgl2');
          const pixels = new Uint8Array(canvas.width * canvas.height * 4);
          gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
          let lit = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            if (Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) > 50 && ++lit > 100) return true;
          }
          return false;
        }, undefined, { timeout: 12000 });
        await page.locator('#pause').click();
        assert.deepEqual(errors, [], name);
      }
      assert.deepEqual(loaded, expected, name + ' texture paths');
      console.log(name, 'play and replay OK, PNGs:', loaded.size);
      await page.close();
    } finally { await server.close(); }
  }
} finally { await browser.close(); }
