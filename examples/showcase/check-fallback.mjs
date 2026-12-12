// Run after npm run arena:offline.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch({ args: ['--disable-webgl'] });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 500 }, offline: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(7000);
  const base = pathToFileURL('out/Tavlei-Arena.html').href;
  await page.goto(base + '?show=void&layers=010&extra=UNTRUSTED');
  await page.getByRole('heading', { name: '3D preview unavailable' }).waitFor();
  assert.equal(await page.evaluate(() => window.__ready), false);
  assert.equal(await page.locator('canvas').count(), 0);
  const command = page.getByLabel('Starter command');
  const prompt = page.getByLabel('AI prompt');
  assert.equal(await command.inputValue(), 'npm run arena:starter -- "?show=void&layers=010" ../void-010-demo');
  assert.match(await prompt.inputValue(), /portal\/ground/);
  assert.doesNotMatch(await prompt.inputValue(), /black_hole|shockwave|UNTRUSTED/);
  await command.focus();
  assert.ok(await command.evaluate(el => el.selectionEnd - el.selectionStart === el.value.length));
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Retry' }).click()]);
  assert.match(await command.inputValue(), /layers=010/);
  const options = page.getByLabel('Combo');
  await options.selectOption('wings');
  assert.match(await prompt.inputValue(), /Phoenix/);
  assert.doesNotMatch(await command.inputValue(), /layers=/);
  await options.selectOption('void');
  assert.match(await command.inputValue(), /layers=010/);
  for (const width of [320, 1366]) {
    await page.setViewportSize({ width, height: 500 });
    assert.ok(await page.evaluate(() => document.querySelector('main').scrollWidth <= innerWidth));
  }
  await page.goto(base);
  assert.equal(await options.locator('option').count(), 8);
  assert.match(await command.inputValue(), /show=void"/);
  assert.deepEqual(errors, []);
  console.log('Offline renderer fallback, retry and layer handoff OK');
} finally { await browser.close(); }
