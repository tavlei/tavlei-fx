import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Run after npm run arena:offline.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 }, hasTouch: true, offline: true });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  const touch = await page.context().newCDPSession(page);
  const send = (type, ...xs) => touch.send('Input.dispatchTouchEvent', {
    type, touchPoints: xs.map((x, id) => ({ id, x, y: 350 })),
  });
  const frame = async () => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    return page.locator('canvas').first().screenshot();
  };
  await page.goto(pathToFileURL('out/Tavlei-Arena.html').href + '?show=wings');
  await page.waitForFunction(() => window.__ready);
  await page.waitForTimeout(700);
  await page.keyboard.press('p');
  const initial = await frame();
  await page.mouse.move(195, 350);
  await page.mouse.wheel(0, -500);
  const near = await frame();
  await page.mouse.wheel(0, 900);
  const far = await frame();
  assert.ok(!near.equals(far));
  await page.mouse.dblclick(195, 350);
  assert.ok(initial.equals(await frame()));
  await send('touchStart', 145, 245);
  await send('touchMove', 80, 310);
  assert.ok(near.equals(await frame()), 'spread should match nearest wheel position without orbit');
  await send('touchMove', 175, 215);
  assert.ok(far.equals(await frame()), 'pinch should match farthest wheel position without orbit');
  await send('touchMove', 145, 245);
  await send('touchEnd');
  assert.ok(initial.equals(await frame()), 'original span restores framing');
  await send('touchStart', 150);
  await send('touchMove', 205);
  await send('touchEnd');
  const orbit = await frame();
  assert.ok(!initial.equals(orbit), 'single touch should orbit after pinch release');
  await page.mouse.dblclick(195, 350);
  await send('touchStart', 145, 245);
  await send('touchCancel');
  await send('touchStart', 150);
  await send('touchMove', 205);
  await send('touchEnd');
  assert.ok(orbit.equals(await frame()), 'single touch should orbit identically after cancellation');
  await page.mouse.dblclick(195, 350);
  assert.ok(initial.equals(await frame()));
  assert.deepEqual(errors, []);
  console.log('Pinch, spread, cancellation, orbit and reset OK');
} finally { await browser.close(); }
