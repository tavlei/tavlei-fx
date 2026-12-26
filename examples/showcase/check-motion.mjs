import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 700 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.context().setOffline(true);
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.clip = this; return play.call(this); };
  });
  const base = pathToFileURL('out/Tavlei-Arena.html').href;
  await page.goto(base);
  await page.waitForFunction(() => window.__ready);
  const control = page.locator('.freeze');
  assert.equal(await control.count(), 1);
  const paused = async value => assert.equal(await control.getAttribute('aria-label'), value ? 'Resume animation' : 'Pause animation');
  await paused(true);
  assert.equal(await page.locator('#code').textContent(), '');
  assert.equal(await page.locator('.spell-name').getAttribute('data-label'), 'Choose a spell');
  await page.keyboard.press('p');
  await paused(false);
  await page.waitForFunction(() => document.getElementById('code').textContent.includes('black_hole'));
  await control.click();
  await paused(true);
  const canvas = page.locator('canvas').first();
  const still = await canvas.screenshot();
  await page.waitForTimeout(500);
  assert.ok(still.equals(await canvas.screenshot()), 'canvas changed while paused');
  await page.keyboard.press('1');
  await paused(false);
  await page.waitForFunction(() => window.__hits > 0);
  await page.goto(base + '?show=tempest');
  await page.waitForFunction(() => window.__ready);
  await paused(false);
  await page.locator('.cue').click();
  await page.waitForFunction(() => window.clip?.currentTime > .1);
  await page.keyboard.press('p');
  await paused(true);
  const t = await page.evaluate(() => window.clip.currentTime);
  await page.waitForTimeout(300);
  assert.ok(await page.evaluate(t => window.clip.paused && window.clip.currentTime === t, t));
  await control.click();
  await page.waitForFunction(t => window.clip.currentTime > t, t);
  for (const [width, height] of [[320,568], [390,700], [740,360], [851,700], [901,700], [1024,768], [1280,720]]) {
    await page.setViewportSize({ width, height });
    assert.ok(await page.evaluate(() => document.querySelector('header').getBoundingClientRect().right <=
      document.querySelector('.tools').getBoundingClientRect().left), 'header overlap at ' + width);
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForSelector('.freeze[aria-label="Resume animation"]');
  await page.goto(base + '?capture=none&w=320&h=180');
  await page.waitForFunction(() => window.__ready);
  assert.equal(await control.count(), 0);
  assert.equal(await page.evaluate(() => typeof window.__step), 'function');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(base);
  await page.waitForFunction(() => document.getElementById('code').textContent.includes('black_hole'));
  await paused(false);
  assert.deepEqual(errors, []);
  console.log('PASS reduced motion, pause, replay, sound, layout and capture');
} finally { await browser.close(); }
