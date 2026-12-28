// Capture a real projectile in the production build. No external media or audio.
// Usage: node scripts/record-rune.mjs out/rune/dist docs/media/rune-break.jpg
import { chromium } from 'playwright';
import { join } from 'node:path';

const [folder = 'out/rune/dist', file = 'docs/media/rune-break.jpg'] = process.argv.slice(2);
const base = 'https://runes.invalid/fiber/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.route('**/*', (route) => {
    const url = route.request().url();
    const name = url.slice(base.length) || 'index.html';
    if (!url.startsWith(base) || !/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(html|css|js|png)$/.test(name))
      throw Error('Unexpected resource ' + url);
    return route.fulfill({ path: join(folder, name) });
  });
  await page.clock.install({ time: new Date('2026-12-28T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-28T12:00:02Z'));
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.clock.runFor(600);
  await page.getByText(/Match the rune/).waitFor({ timeout: 4000 });
  await page.keyboard.press('1');
  await page.clock.runFor(Number(process.env.CAPTURE_MS || 350));
  await page.screenshot({ path: file, quality: 92 });
} finally {
  await browser.close();
}
