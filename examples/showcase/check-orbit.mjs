import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Run after npm run arena:offline.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 }, offline: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const canvas = page.locator('canvas').first();
  const base = pathToFileURL('out/Tavlei-Arena.html').href;
  const frame = async () => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    return canvas.screenshot();
  };
  const drag = async (x, y, dx, dy) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy);
    await page.mouse.up();
  };
  for (const [shot, width, height] of [['wings',390,700], ['void',960,540], ['frost',390,700]]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + '?show=' + shot);
    await page.waitForFunction(() => window.__ready);
    await page.waitForTimeout(600);
    await page.keyboard.press('p');
    const before = await frame();
    const x = width / 2, y = height / 2;
    await drag(x, y, 1, 0);
    const small = await frame();
    await drag(x, y, 80, 35);
    const large = await frame();
    const [tinyChange, bigChange] = await page.evaluate(async urls => {
      const surface = document.createElement('canvas');
      surface.width = innerWidth;
      surface.height = innerHeight;
      const ctx = surface.getContext('2d');
      const samples = [];
      for (const url of urls) {
        const image = new Image();
        image.src = url;
        await image.decode();
        ctx.drawImage(image, 0, 0);
        samples.push(ctx.getImageData(0, 0, innerWidth, innerHeight).data);
      }
      return samples.slice(1).map(data =>
        data.reduce((sum, channel, i) => sum + Math.abs(channel - samples[0][i]), 0) / data.length);
    }, [before, small, large].map(png => 'data:image/png;base64,' + png.toString('base64')));
    console.log(shot, 'mean channel difference after small and large drag', tinyChange, bigChange);
    assert.ok(tinyChange > 0 && tinyChange < bigChange, 'a one-pixel drag must not jump to the wide camera');
    await page.mouse.dblclick(x, y);
    assert.ok(before.equals(await frame()), shot + ': reset must restore the exact paused framing');
    await page.mouse.wheel(0, -160);
    assert.ok(!before.equals(await frame()), 'zoom should change framing');
    await page.mouse.dblclick(x, y);
    assert.ok(before.equals(await frame()), shot + ': reset after zoom');
    console.log(shot, 'drag, zoom and exact reset OK');
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
