import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { resolve } from 'node:path';

// Run after npm run build in an exported starter. Pass the starter directory.
const root = resolve(process.argv[2]);
const server = await preview({ root, configFile: false, preview: { host: '127.0.0.1', port: 0 } });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 320, height: 640 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', r => { if (!r.ok() && r.status() !== 304) errors.push([r.status(), r.url()]); });
  await page.addInitScript(() => {
    window.draws = 0;
    const gl = WebGL2RenderingContext.prototype;
    const clear = gl.clear;
    gl.clear = function (...args) { window.draws++; return clear.apply(this, args); };
  });
  const frames = () => page.evaluate(() => window.draws);
  const running = async () => page.waitForFunction(n => window.draws > n, await frames());
  const idle = async () => {
    const n = await frames();
    await page.waitForTimeout(300);
    assert.equal(await frames(), n);
  };
  await page.goto(server.resolvedUrls.local[0]);
  const replay = page.locator('#replay'), pause = page.locator('#pause'), stop = page.locator('#stop');
  assert.equal(await replay.innerText(), 'Play');
  assert.ok(await pause.isDisabled());
  if (await stop.count()) assert.ok(await stop.isDisabled());
  await idle();
  await page.context().grantPermissions(['clipboard-write', 'clipboard-read']);
  const code = page.getByRole('button', { name: 'Code', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Combo source' });
  await code.press('Enter');
  await dialog.waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const guide = readFileSync(resolve(root, 'README.md'), 'utf8');
  const prompt = guide.split('## Task for a coding agent')[1].trim().slice(2);
  assert.ok(prompt.includes(guide.match(/\?show=[^"]+/)[0]));
  for (const file of ['combo.mjs', 'combo.ts', 'AI prompt']) {
    await dialog.getByLabel('Content').focus();
    await dialog.getByLabel('Content').selectOption(file);
    const field = dialog.getByRole('textbox', { name: file, exact: true });
    const expected = file === 'AI prompt' ? prompt : readFileSync(resolve(root, file), 'utf8');
    assert.equal(await field.inputValue(), expected);
    await page.keyboard.press('Tab');
    assert.ok(await field.evaluate(el => el.selectionEnd - el.selectionStart === el.value.length));
    await dialog.getByRole('button', { name: 'Copy', exact: true }).click();
    await dialog.getByText('Copied', { exact: true }).waitFor();
    // Windows clipboard text uses CRLF.
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(copied.replaceAll('\r\n', '\n'), expected);
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
  }
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await code.evaluate(el => document.activeElement === el));
  await idle();
  await replay.press('Enter');
  await running();
  await code.click();
  await idle();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await running();
  await pause.press('Space');
  await code.click();
  await page.keyboard.press('Escape');
  await idle();
  assert.equal(await pause.innerText(), 'Resume');
  await idle();
  await page.setViewportSize({ width: 390, height: 700 });
  await page.waitForFunction(() => document.querySelector('canvas').width === 390);
  await idle();
  await pause.click();
  await running();
  if (await stop.count()) {
    await stop.click();
    assert.ok(await stop.isDisabled());
  }
  await replay.click();
  await running();
  if (await stop.count()) assert.ok(await stop.isEnabled());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  await running();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Resume' }).waitFor();
  await idle();
  assert.deepEqual(errors, []);
  console.log(await page.title(), 'motion controls passed');
} finally {
  await browser.close();
  await server.close();
}
