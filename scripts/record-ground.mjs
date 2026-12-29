// Capture the real paused comparison for the share image and WebGL fallback.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const folder = 'out/guides/ground-contact';
const base = 'https://guide.invalid/tavlei-fx/guides/ground-contact/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*', (r) => {
    const url = r.request().url();
    if (!url.startsWith(base)) return r.abort();
    const file = join(folder, new URL(url).pathname.slice(new URL(base).pathname.length) || 'index.html');
    if (file.endsWith('/cover.jpg') && !existsSync(file)) return r.fulfill({ status: 204 });
    return r.fulfill({ path: file });
  });
  await page.goto(base);
  await page.locator('#angle').waitFor();
  await page.addStyleTag({
    content: `
 #views{position:fixed;inset:0;z-index:3;width:1200px;height:630px;aspect-ratio:auto}
 #captions span{font-size:25px;padding:22px 32px;background:linear-gradient(#0d132fe3,transparent 110px)}
 #views:after{content:"Tavlei FX   /   Ground contact in three.js";position:absolute;inset:auto 0 0;color:white;font-weight:630;font-size:22px;padding:45px 32px 18px;background:linear-gradient(transparent,#11162be0)}
 `,
  });
  await page.waitForFunction(
    () => document.querySelector('canvas').width === 1200 && document.querySelector('canvas').height === 630,
  );
  assert.deepEqual(errors, []);
  await page.screenshot({ path: 'docs/media/ground.jpg', quality: 92 });
} finally {
  await browser.close();
}
