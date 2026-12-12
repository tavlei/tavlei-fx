import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Run after npm run arena:offline.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 }, offline: true });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.clip = this; return play.call(this); };
    window.framesDrawn = 0;
    const gl = WebGL2RenderingContext.prototype;
    const clear = gl.clear;
    gl.clear = function (...args) { window.framesDrawn++; return clear.apply(this, args); };
  });
  const base = pathToFileURL('out/Tavlei-Arena.html').href;
  const count = () => page.evaluate(() => window.framesDrawn);
  for (const paused of [false, true]) {
    await page.goto(base + (paused ? '?show=void&layers=010' : '?show=tempest'));
    await page.waitForFunction(() => window.__ready && window.framesDrawn > 0);
    if (paused) await page.keyboard.press('p');
    else {
      await page.locator('.cue').click();
      await page.waitForFunction(() => window.clip?.currentTime > .05);
    }
    const canvas = page.locator('canvas').first();
    const still = paused ? await canvas.screenshot() : undefined;
    const source = await page.locator('#code').textContent();
    await page.evaluate(() => new Promise(resolve => {
      const canvas = document.querySelector('canvas');
      window.loss = canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
      canvas.addEventListener('webglcontextlost', () => resolve(), { once: true });
      window.loss.loseContext();
    }));
    const status = page.getByRole('status', { name: 'Graphics' });
    assert.ok(await status.isVisible(), 'show a recovery message');
    if (!paused) assert.ok(await page.evaluate(() => window.clip.paused));
    const before = await count();
    await page.waitForTimeout(400);
    assert.equal(await count(), before);
    await page.evaluate(() => window.loss.restoreContext());
    await status.waitFor({ state: 'hidden', timeout: 8000 });
    await page.waitForFunction(n => window.framesDrawn > n, before);
    assert.equal(await page.locator('#code').textContent(), source);
    assert.equal(await page.locator('.freeze').getAttribute('aria-label'), paused ? 'Resume animation' : 'Pause animation');
    if (paused) {
      const restored = await count();
      const image = await canvas.screenshot();
      console.log('Paused frame identical:', still.equals(image), still.length, image.length);
      assert.ok(still.equals(image), 'restored frame changed');
      await page.waitForTimeout(350);
      assert.equal(await count(), restored);
      await page.keyboard.press('p');
    } else await page.waitForFunction(() => !window.clip.paused || window.clip.ended);
    await page.waitForFunction(n => window.framesDrawn > n, await count());
    console.log('Restored', paused ? 'paused remix' : 'playing Tempest');
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
