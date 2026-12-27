// Run from the root after node scripts/arena-pages.mjs --embed.
// Serve a sandboxed iframe under an unrelated host with a non-root path.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
const base = 'https://media.invalid/preview/107/';
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 568 } });
  const faults = [];
  const textures = new Set();
  page.on('pageerror', (e) => faults.push(e.message));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.href === 'https://container.invalid/') {
      return route.fulfill({
        contentType: 'text/html',
        body: `<body style="margin:0"><iframe title="Arena" style="border:0;width:100vw;height:100vh"
        sandbox="allow-scripts allow-same-origin allow-popups allow-modals" src="${base}index.html"></iframe>`,
      });
    }
    const file = url.href.slice(base.length).split('?')[0];
    if (url.href.startsWith(base) && (file === 'index.html' || /^textures\/[\w/-]+\.png$/.test(file))) {
      if (file.endsWith('.png')) textures.add(file);
      return route.fulfill({
        body: readFileSync('out/arena-embed/' + file),
        contentType: file.endsWith('.png') ? 'image/png' : 'text/html; charset=utf-8',
      });
    }
    faults.push(url.origin + url.pathname.slice(0, 72));
    return route.abort();
  });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value) => {
          window.copied = value;
        },
      },
    }),
  );
  await page.goto('https://container.invalid/');
  const frame = page.frames().find((f) => f.url().startsWith(base));
  assert.ok(frame);
  await frame.waitForFunction(() => window.__ready);
  assert.match(await frame.locator('#code').textContent(), /vortex\/black_hole/);
  assert.equal(await frame.locator('header a').getAttribute('href'), 'https://github.com/tavlei/tavlei-fx');
  assert.ok(textures.size > 0 && textures.size < 12);
  for (const width of [960, 390]) {
    await page.setViewportSize({ width, height: width < 500 ? 750 : 568 });
    await frame.locator('.specials button').nth(1).click();
    await frame.locator('.mix').click();
    await frame.getByLabel('Portal', { exact: true }).uncheck();
    if (await frame.locator('#layers .dismiss').isVisible()) await frame.locator('#layers .dismiss').click();
    await frame.getByText('Copy link', { exact: true }).click();
    assert.equal(
      await frame.evaluate(() => window.copied),
      'https://tavlei.github.io/tavlei-fx/Tavlei-Arena.html?show=void&layers=101',
    );
    assert.ok(frame.url().startsWith(base));
    await frame.locator('.specials button').nth(2).click();
    await frame.getByText('Copy code', { exact: true }).click();
    assert.match(await frame.evaluate(() => window.copied), /aura\/wings/);
    assert.deepEqual(faults, []);
  }
  console.log('Verified embedded arena, textures, source, gameplay and share links.');
} finally {
  await browser.close();
}
