import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.context().setOffline(true);
  await page.addInitScript(() => {
    window.draws = 0;
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const proto = WebGL2RenderingContext.prototype;
      const draw = proto[name];
      proto[name] = function (...args) {
        window.draws++;
        return draw.apply(this, args);
      };
    }
  });
  const frames = n => page.evaluate(async count => {
    const start = window.draws;
    while (count--) await new Promise(resolve => requestAnimationFrame(resolve));
    return window.draws - start;
  }, n);
  const idle = async label => {
    await frames(3);
    const draws = await frames(5);
    console.log(label, draws, 'draw calls in five animation frames');
    assert.equal(draws, 0, label);
  };
  const change = async (label, action) => {
    const before = await page.evaluate(() => window.draws);
    await action();
    await page.waitForFunction(n => window.draws > n, before);
    await idle(label);
  };
  const url = pathToFileURL('out/Tavlei-Arena.html').href;
  await page.goto(url);
  await page.waitForFunction(() => window.__ready && window.draws > 0);
  await idle('reduced motion');
  await page.keyboard.press('p');
  await page.waitForFunction(() => document.getElementById('code').textContent.includes('black_hole'));
  assert.ok(await frames(3) > 0, 'running scene must draw');
  await page.keyboard.press('p');
  await idle('paused combo');
  await change('resize', () => page.setViewportSize({ width: 720, height: 480 }));
  await change('orbit', async () => {
    await page.mouse.move(330, 210);
    await page.mouse.down();
    await page.mouse.move(420, 230);
    await page.mouse.up();
  });
  await change('stop', () => page.locator('.stop').click());
  await page.keyboard.press('2');
  await page.waitForFunction(() => window.__hits > 0);
  assert.ok(await frames(3) > 0, 'resumed scene must draw');
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
