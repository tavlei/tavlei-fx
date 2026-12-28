// Run after building the guide. Capture the actual model poses at impact.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const base = 'https://example.invalid/tavlei-fx/guides/model-break/';
const root = 'out/guides/model-break/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  const faults = [];
  p.on('pageerror', (err) => faults.push(err.message));
  await p.route('**/*', (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const file = join(root, new URL(url).pathname.slice(new URL(base).pathname.length) || 'index.html');
    if (!existsSync(file) && file.endsWith('/cover.jpg')) return route.fulfill({ status: 204 });
    return route.fulfill({ path: file });
  });
  await p.goto(base + '?model=windmill&at=1.50&frame=hit');
  await p.locator('#timing:enabled').waitFor({ timeout: 14000 });
  assert.match(await p.locator('#cut').innerText(), /135\.0°/);
  await p.addStyleTag({
    content:
      'figure{position:fixed;inset:0;z-index:10;height:100%;width:100%;aspect-ratio:auto;border:0}.stage{aspect-ratio:auto}.names{font-size:1.75rem;top:1.1rem}.pin{width:20px;height:20px}.stage canvas{pointer-events:none}#phase{display:none}figcaption{font-size:1.75rem}figcaption span{padding:1.1rem 0}',
  });
  await p.waitForFunction(() => document.querySelector('canvas').width === 1200);
  await p.locator('figure').screenshot({ path: 'docs/media/model-break.jpg', quality: 92 });
  assert.deepEqual(faults, []);
} finally {
  await browser.close();
}
