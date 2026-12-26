import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Run after npm run arena:offline.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 320, height: 568 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.context().setOffline(true);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async text => {
      if (window.deny) throw new Error('denied');
      window.copied = text;
    } },
  }));
  await page.goto(pathToFileURL('out/Tavlei-Arena.html').href + '?show=void&layers=010&junk=BADINPUT');
  await page.waitForFunction(() => window.__ready);
  const focused = selector => page.evaluate(s => document.activeElement.matches(s), selector);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    await page.locator('.mix').press('Enter');
    assert.ok(await focused('#layers input:enabled'), 'Layers should focus an editable checkbox');
    await page.keyboard.press('Escape');
    assert.ok(await focused('.mix'));
    assert.ok(await page.locator('#layers').isHidden());
    await page.locator('.browse').press('Enter');
    assert.ok(await focused('#catalog input'), 'keyboard access to search');
    await page.keyboard.press('Escape');
    assert.ok(await focused('.browse'));
    await page.locator('.mix').press('Space');
    await page.locator('.mix').focus();
    await page.keyboard.press('Escape');
    assert.ok(await page.locator('#layers').isHidden());
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await page.locator('.browse').tap();
  assert.ok(!(await focused('#catalog input')), 'pointer should not summon a mobile keyboard');
  await page.keyboard.press('Escape');
  await page.locator('.mix').press('Enter');
  await page.locator('.restore').press('Enter');
  assert.ok(await focused('#layers input:enabled'), 'disabled restore should not drop focus');
  await page.keyboard.press('Escape');
  await page.locator('.stop').press('Enter');
  assert.ok(await focused('.browse'));
  await page.goto(pathToFileURL('out/Tavlei-Arena.html').href + '?show=void&layers=010&junk=BADINPUT');
  await page.waitForFunction(() => window.__ready);
  await page.locator('.mix').click();
  const starter = page.getByRole('button', { name: 'Copy starter command' });
  assert.equal(await starter.count(), 1);
  await starter.press('Enter');
  assert.equal(await page.evaluate(() => window.copied), 'npm run arena:starter -- "?show=void&layers=010" ../void-010-demo');
  const copy = page.getByRole('button', { name: 'Copy AI prompt' });
  assert.equal(await copy.count(), 1);
  await copy.focus();
  await page.keyboard.press('Enter');
  assert.equal(await copy.innerText(), 'Prompt copied');
  const prompt = await page.evaluate(() => window.copied);
  assert.match(prompt, /Singularity/);
  assert.match(prompt, /portal\/ground/);
  assert.match(prompt, /"\?show=void&layers=010"/);
  assert.doesNotMatch(prompt, /BADINPUT|black_hole|shockwave/);
  await page.locator('.restore').click();
  assert.equal(await copy.innerText(), 'Copy AI prompt');
  await page.evaluate(() => { window.deny = true; });
  const manual = page.waitForEvent('dialog');
  const press = starter.click();
  const command = await manual;
  assert.equal(command.defaultValue(), 'npm run arena:starter -- "?show=void" ../void-demo');
  await command.dismiss();
  await press;
  const dialog = page.waitForEvent('dialog');
  const click = copy.click();
  const fallback = await dialog;
  const full = fallback.defaultValue();
  await fallback.dismiss();
  await click;
  assert.match(full, /"\?show=void"/);
  assert.match(full, /black_hole/);
  assert.match(full, /shockwave/);
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('.mix').evaluate(el => el === document.activeElement));
  await page.evaluate(() => { window.deny = false; });
  await page.locator('.specials button').nth(7).click();
  await page.locator('.mix').click();
  for (const [width, height] of [[320,568],[390,700],[740,360],[1280,720]]) {
    await page.setViewportSize({ width, height });
    await starter.click();
    assert.equal(await page.evaluate(() => window.copied), 'npm run arena:starter -- "?show=tempest" ../tempest-demo');
    assert.ok(await starter.evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && el.scrollWidth <= el.clientWidth;
    }));
    await copy.click();
    assert.match(await page.evaluate(() => window.copied), /Tempest/);
    assert.ok(await copy.evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight &&
        el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight;
    }));
  }
  const client = new Client({ name: 'arena-handoff', version: '1' });
  try {
    await client.connect(new StdioClientTransport({
      command: process.execPath,
      args: [fileURLToPath(new URL('../../tools/cli/bin/tavlei-fx.mjs', import.meta.url)), 'mcp'],
      cwd: tmpdir(),
    }));
    await client.listTools();
    for (const [text, count] of [[prompt, 1], [full, 3], [await page.evaluate(() => window.copied), 6]]) {
      const match = text.match(/show_combo (\{[^}]+\})/);
      assert.ok(match, 'copied request must include MCP arguments');
      const args = JSON.parse(match[1]);
      const result = await client.callTool({ name: 'show_combo', arguments: args });
      assert.ok(!result.isError);
      const data = result.structuredContent;
      assert.equal(data.preset, args.selection);
      assert.equal(data.layers.length, count);
      assert.ok(text.includes(data.title));
      assert.ok(text.includes('arena:combo -- "' + data.preset + '" -'));
      assert.ok(text.includes('--textures "' + data.preset + '"'));
      assert.ok(text.includes('--registry effects.json "' + data.preset + '"'));
      assert.equal(text.includes('returned stop function'), data.loopCount > 0);
      const dir = mkdtempSync(join(tmpdir(), 'combo-handoff-'));
      try {
        const path = join(dir, 'effects.json');
        execFileSync(process.execPath, ['--import', 'tsx', 'scripts/arena-combo.ts', '--registry', path, data.preset]);
        assert.deepEqual(Object.keys(JSON.parse(readFileSync(path, 'utf8'))).sort(), data.registryKeys);
      } finally { rmSync(dir, { recursive: true, force: true }); }
      if (count === 1) {
        assert.match(data.source, /portal\/ground/);
        assert.doesNotMatch(data.source, /black_hole|shockwave/);
        assert.equal(data.textures.length, 1);
      }
    }
  } finally { await client.close(); }
  assert.deepEqual(errors, []);
  console.log('OK: MCP module handoff, selected layers, restore, clipboard fallback, keyboard, portrait, landscape, desktop');
} finally { await browser.close(); }
