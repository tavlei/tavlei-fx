import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Run after npm run arena:offline, with Chromium installed.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => {
    if (/^https?:/.test(req.url())) errors.push(req.url());
  });
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180));
  });
  await page.context().setOffline(true);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async text => { window.copied = text; } },
  }));
  await page.goto(pathToFileURL('out/Start.html').href);
  assert.match(await page.locator('header').innerText(), /\d+ effects/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByText('Copy prompt', { exact: true }).click();
  assert.match(await page.evaluate(() => window.copied), /skills\/tavlei-fx\/SKILL.md/);
  const combo = page.getByLabel('Choose a combo');
  assert.equal(await combo.locator('option').count(), 8);
  await page.locator('details').evaluateAll(nodes => nodes.forEach(n => n.open = true));
  for (const width of [320, 390, 1366]) {
    await page.setViewportSize({ width, height: 700 });
    for (const key of ['meteor', 'wings', 'frost', 'inferno', 'gate', 'bloom', 'tempest', 'void']) {
      await combo.selectOption(key);
      const name = await combo.locator('option:checked').innerText();
      assert.equal(await page.locator('#open').getAttribute('href'), 'Tavlei-Arena.html?show=' + key);
      await page.getByText('Copy prompt', { exact: true }).click();
      const prompt = await page.evaluate(() => window.copied);
      assert.ok(prompt.includes(name + ' combo') && prompt.includes('"?show=' + key + '"'));
      await page.getByText('Copy commands', { exact: true }).click();
      assert.equal(await page.evaluate(() => window.copied), [
        'npm ci', 'npm run arena:starter -- ' + key + ' ../' + key + '-demo',
        'cd ../' + key + '-demo', 'npm install', 'npm run dev',
      ].join('\n'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
  await page.setViewportSize({ width: 390, height: 700 });
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw Error('Denied'); };
    window.prompt = (_, text) => { window.manual = text; };
  });
  await page.getByText('Copy prompt', { exact: true }).click();
  assert.match(await page.evaluate(() => window.manual), /Singularity combo/);
  console.log('Offline combo handoff passed');
  await page.getByRole('link', { name: /Phoenix/ }).click();
  await page.waitForFunction(() => window.__ready);
  for (const [i, shot] of ['meteor', 'void', 'wings', 'frost', 'inferno', 'gate', 'bloom', 'tempest'].entries()) {
    await page.locator('.specials button').nth(i).click();
    await page.getByText('Copy preset', { exact: true }).click();
    assert.equal(await page.evaluate(() => window.copied), '?show=' + shot);
    const snippet = await page.locator('#code').textContent();
    assert.match(snippet, /fx\.(loop|play)/);
    await page.getByText('Copy code', { exact: true }).click();
    assert.equal(await page.evaluate(() => window.copied), snippet);
    assert.deepEqual(errors, []);
    console.log('Offline preset and code OK', shot);
  }
  // A shared remix must keep its exact layers on reload, replay and copy.
  await page.locator('.specials button').nth(1).click();
  await page.locator('.mix').click();
  await page.getByLabel('Portal', { exact: true }).uncheck();
  await page.getByText('Copy preset', { exact: true }).click();
  const remix = await page.evaluate(() => window.copied);
  assert.equal(remix, '?show=void&layers=101');
  const code = await page.locator('#code').textContent();
  assert.ok(code.includes('black_hole') && code.includes('shockwave') && !code.includes('portal'));
  await page.goto(pathToFileURL('out/Tavlei-Arena.html').href + remix);
  await page.waitForFunction(() => window.__ready);
  await page.locator('.replay').click();
  await page.getByText('Copy code', { exact: true }).click();
  assert.equal(await page.evaluate(() => window.copied), code);
  await page.locator('.mix').click();
  await page.getByLabel('Black hole', { exact: true }).uncheck();
  assert.ok(await page.getByLabel('Shockwave', { exact: true }).isDisabled());
  await page.locator('.restore').click();
  assert.ok((await page.locator('#code').textContent()).includes('portal/ground'));
  await page.locator('.stop').click();
  assert.ok(await page.locator('#layers').isHidden());
  assert.deepEqual(errors, []);
  console.log('Offline remix, replay, restore and stop OK');
} finally {
  await browser.close();
}
