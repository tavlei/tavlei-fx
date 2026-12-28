// Run after the guide build, then rebuild to include the new social poster.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root = 'out/guides/moving-wings/';
const base = 'https://example.invalid/tavlei-fx/guides/moving-wings/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  const errors = [];
  p.on('pageerror', (error) => errors.push(error.message));
  await p.route('**/*', (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const path = join(root, new URL(url).pathname.slice(new URL(base).pathname.length) || 'index.html');
    if (!existsSync(path) && path.endsWith('/cover.jpg')) return route.fulfill({ status: 204 });
    return route.fulfill({ path });
  });
  await p.goto(base + '?look=fire&height=1.35&still=1');
  await p.locator('#height:enabled').waitFor({ timeout: 12000 });
  await p.addStyleTag({
    content:
      '.stage{position:fixed;inset:0;z-index:10;height:100%;width:100%;aspect-ratio:auto} #still,figcaption { display:none }',
  });
  await p.waitForFunction(
    () => document.querySelector('canvas').width === 1200 && document.querySelector('canvas').height === 630,
  );
  const canvas = p.locator('canvas');
  assert.equal(await p.evaluate(() => document.elementFromPoint(350, 310)?.tagName), 'CANVAS');
  await canvas.screenshot({ path: 'docs/media/flight.jpg', quality: 92 });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
