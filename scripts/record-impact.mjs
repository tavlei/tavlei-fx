// Run after the guide build, then rebuild to include the new social poster.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root = 'out/guides/projectile-impact/';
const base = 'https://example.invalid/tavlei-fx/guides/projectile-impact/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  const errors = [];
  p.on('pageerror', (error) => errors.push(error.message));
  await p.route('**/*', (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const path = join(root, new URL(url).pathname.split('/').at(-1) || 'index.html');
    if (!existsSync(path) && path.endsWith('/cover.jpg')) return route.fulfill({ status: 204 });
    return route.fulfill({ path });
  });
  await p.goto(base + '?trigger=hit&at=390');
  await p.locator('#play:enabled').waitFor({ timeout: 12000 });
  await p.addStyleTag({
    content: '.stage{position:fixed;inset:0;z-index:10;aspect-ratio:auto} #still,.transport { display:none }',
  });
  await p.waitForFunction(
    () => document.querySelector('canvas').width === 1200 && document.querySelector('canvas').height === 630,
  );
  const canvas = p.locator('canvas');
  assert.equal(await p.evaluate(() => document.elementFromPoint(350, 310)?.tagName), 'CANVAS');
  await canvas.screenshot({ path: 'docs/media/impact.jpg', quality: 92 });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
