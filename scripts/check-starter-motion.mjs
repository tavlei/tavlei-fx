import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { resolve } from 'node:path';

// Run after npm run build in an exported starter. Pass the starter directory.
const root = resolve(process.argv[2]);
const server = await preview({ root, configFile: false, preview: { host: '127.0.0.1', port: 0 } });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 320, height: 640 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', r => { if (!r.ok() && r.status() !== 304) errors.push([r.status(), r.url()]); });
  await page.addInitScript(() => {
    window.draws = 0;
    const gl = WebGL2RenderingContext.prototype;
    const clear = gl.clear;
    gl.clear = function (...args) { window.draws++; return clear.apply(this, args); };
  });
  const frames = () => page.evaluate(() => window.draws);
  const running = async () => page.waitForFunction(n => window.draws > n, await frames());
  const idle = async () => {
    const n = await frames();
    await page.waitForTimeout(300);
    assert.equal(await frames(), n);
  };
  await page.goto(server.resolvedUrls.local[0]);
  const replay = page.locator('#replay'), pause = page.locator('#pause'), stop = page.locator('#stop');
  assert.equal(await replay.innerText(), 'Play');
  assert.ok(await pause.isDisabled());
  if (await stop.count()) assert.ok(await stop.isDisabled());
  await idle();
  await replay.press('Enter');
  await running();
  await pause.press('Space');
  assert.equal(await pause.innerText(), 'Resume');
  await idle();
  await page.setViewportSize({ width: 390, height: 700 });
  await page.waitForFunction(() => document.querySelector('canvas').width === 390);
  await idle();
  await pause.click();
  await running();
  if (await stop.count()) {
    await stop.click();
    assert.ok(await stop.isDisabled());
  }
  await replay.click();
  await running();
  if (await stop.count()) assert.ok(await stop.isEnabled());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await running();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Resume' }).waitFor();
  await idle();
  assert.deepEqual(errors, []);
  console.log(await page.title(), 'motion controls passed');
} finally {
  await browser.close();
  await server.close();
}
