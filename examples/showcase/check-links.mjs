import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

// Run from the repository root after building tavlei-fx.
const server = await createServer({
  root: fileURLToPath(new URL('.', import.meta.url)),
  server: { host: '127.0.0.1', port: 0 },
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const base = server.resolvedUrls.local[0];
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  // Step around each FXIR impact boundary, then ensure the hold does not hit again.
  const scene = await context.newPage();
  for (const [spell, impact] of [['beam', 0.4], ['slash', 0.1]]) {
    await scene.goto(base + '?capture=' + spell + '&w=320&h=180');
    await scene.waitForFunction(() => window.__ready);
    const hits = await scene.evaluate(time => {
      const advance = dt => { window.__step(dt); return window.__hits; };
      for (let i = 0; i < Math.round(time * 20) - 1; i++) advance(0.05);
      return [advance(0.04), advance(0.02), advance(0.05)];
    }, impact);
    assert.deepEqual(hits, [0, 1, 1], spell + ' impact');
    console.log('PASS', spell, 'impact timing');
  }
  await scene.close();
  const library = await context.newPage();
  const faults = [];
  library.on('pageerror', e => faults.push(e.message));
  await library.goto(base + '?show=void&layers=010');
  await library.waitForFunction(() => window.__ready);
  assert.match(await library.locator('#code').textContent(), /portal\/ground/);
  assert.doesNotMatch(await library.locator('#code').textContent(), /black_hole/);
  await library.locator('.browse').click();
  assert.ok(await library.locator('.variant').isHidden());
  await library.keyboard.press('Escape');
  await library.keyboard.press('a');
  assert.equal(library.url(), base);
  await library.goto(base + '?fx=aura%2Fwings&style=realistic&element=fire');
  await library.waitForFunction(() => window.__ready);
  assert.match(await library.locator('#code').textContent(), /aura\/wings/);
  await library.locator('.browse').click();
  const registryCount = Number(await library.locator('.browse b').textContent());
  assert.equal(await library.locator('.choices button').count(), registryCount);
  const search = library.getByRole('searchbox');
  const results = library.locator('.choices button');
  const first = results.first();
  const last = results.last();
  const focused = async item => assert.ok(await item.evaluate(el => el === document.activeElement));
  assert.equal(await results.evaluateAll(bs => bs.filter(b => b.tabIndex === 0).length), 1);
  await search.press('ArrowDown');
  await focused(first);
  await library.keyboard.press('End');
  await focused(last);
  await library.keyboard.press('Tab');
  await focused(library.getByLabel('Effect style', { exact: true }));
  await library.keyboard.press('Shift+Tab');
  await focused(last);
  await library.keyboard.press('Home');
  await focused(first);
  await library.keyboard.press('ArrowDown');
  await focused(results.nth(1));
  await library.keyboard.press('ArrowUp');
  await focused(first);
  await library.keyboard.press('ArrowUp');
  await focused(search);
  await search.fill('no-such-spell-xyz');
  await search.press('ArrowDown');
  await focused(search);
  await search.fill('');
  await search.press('ArrowUp');
  await focused(last);
  await library.keyboard.press('Escape');
  await focused(library.locator('.browse'));
  await library.locator('.browse').click();
  console.log('PASS library keyboard navigation');
  for (const [name, shot] of [['Singularity', 'void'], ['PHOENIX', 'wings'], ['Meteorfall', 'meteor'], ['Ice Nova', 'frost'],
    ['Firestorm', 'inferno'], ['Star Gate', 'gate'], ['Life Bloom', 'bloom'], ['Tempest', 'tempest']]) {
    await search.fill(name);
    assert.equal(await library.locator('.choices button').first().getAttribute('data-shot', { timeout: 2500 }), shot);
    await search.press('Enter');
    assert.equal(library.url(), base + '?show=' + shot);
    const snippet = await library.locator('#code').textContent();
    const loopCount = (snippet.match(/fx\.loop\(/g) ?? []).length;
    const handles = [...snippet.matchAll(/const (\w+) = fx\.loop\(/g)].map(m => m[1]);
    assert.equal(handles.length, loopCount, shot + ' must retain every loop');
    assert.equal(new Set(handles).size, loopCount);
    for (const handle of handles) {
      assert.ok(snippet.includes('// ' + handle + '.stop()'), shot + ' cleanup for ' + handle);
    }
    if (await search.isHidden()) await library.locator('.browse').click();
  }
  await search.fill('singularity');
  await library.getByLabel('Style', { exact: true }).selectOption('toon');
  assert.equal(await library.locator('.choices [data-shot]').count(), 0);
  await library.getByLabel('Style', { exact: true }).selectOption('');
  await search.fill('');
  assert.equal(await library.locator('.choices button').count(), registryCount);
  console.log('PASS spotlight search');
  await library.getByRole('searchbox').fill('meteor');
  await library.locator('[data-id="sky_strike/meteor"]').click();
  await search.fill('Singularity');
  assert.ok(await library.locator('.launch').isHidden());
  assert.ok(await library.locator('.variant').isHidden());
  assert.ok(await library.locator('.replay').isVisible());
  await search.fill('');
  assert.ok(await library.locator('.launch').isVisible());
  assert.equal(await library.locator('.launch').textContent(), 'Play Meteor');
  await library.getByLabel('Element', { exact: true }).selectOption('ice');
  assert.equal(new URL(library.url()).searchParams.get('element'), 'ice');
  await library.reload();
  await library.waitForFunction(() => window.__ready);
  assert.match(await library.locator('#code').textContent(), /meteor:ice/);
  const viewCode = library.getByText('View code', { exact: true });
  const copyCode = library.getByText('Copy code', { exact: true });
  await viewCode.click();
  assert.ok(await library.locator('#code').isVisible());
  await library.locator('.stop').click();
  assert.equal(library.url(), base);
  assert.ok(await copyCode.isDisabled());
  assert.ok(await viewCode.isDisabled());
  assert.equal(await viewCode.getAttribute('aria-expanded'), 'false');
  assert.ok(await library.locator('#code').isHidden());
  await library.keyboard.press('2');
  assert.ok(await copyCode.isEnabled());
  assert.ok(await viewCode.isEnabled());
  assert.match(await library.locator('#code').textContent(), /orb:ice/);
  console.log('PASS stop and code recovery');
  // Style changes keep the current element unless that style lacks it.
  for (const [id, fromStyle, toStyle, expected] of [
    ['zone/wall', 'realistic', 'toon', 'ice'],
    ['projectile/orb', 'toon', 'realistic', 'lightning'],
  ]) {
    await library.goto(base + '?' + new URLSearchParams({ fx: id, style: fromStyle, element: 'ice' }));
    await library.waitForFunction(() => window.__ready);
    await library.locator('.browse').click();
    const element = library.getByLabel('Element', { exact: true });
    assert.equal(await element.inputValue(), 'ice');
    await library.getByLabel('Effect style', { exact: true }).selectOption(toStyle);
    assert.equal(await element.inputValue(), expected);
    const params = new URL(library.url()).searchParams;
    assert.equal(params.get('element'), expected);
    assert.equal(params.get('style'), toStyle);
    assert.ok((await library.locator('#code').textContent()).includes(id + ':' + expected));
  }
  console.log('PASS style changes');
  for (const [id, origin] of [['cone/breath', '[-1.95, 1, 0]'], ['zone/wall', '[0, 0.025, 0]']]) {
    await library.locator('[data-id="' + id + '"]').click();
    const code = await library.locator('#code').textContent();
    assert.ok(code.includes("fx.loop('" + id + ":") && code.includes(origin), code);
  }
  console.log('PASS cone and ground origins');
  for (const id of ['dash/leap', 'dash/air_dash', 'splash/wake', 'smoke_cloud/dust_trail']) {
    await library.locator('[data-id="' + id + '"]').click();
    const code = await library.locator('#code').textContent();
    const y = id === 'dash/air_dash' ? 1 : 0.025;
    assert.ok(code.includes(`from: [-1.95, ${y}, 0], to: [1.95, ${y}, 0]`), code);
  }
  console.log('PASS unit paths');
  for (const [id, origin] of [
    ['beam/heal', 'from: [-0.93, 1, 0], to: [1.07, 1, 0]'],
    ['cast/hand_flash', '[-1.95, 1, 0]'], // switching away restores the ordinary stance
    ['muzzle/magic', '[-1.95, 1, 0]'],
    ['world_ui/selection_ring', '[-2.4, 0.025, 0]'],
    ['world_ui/guide_path', '[0, 0.025, 0]'],
    ['cast/ground_gather', '[-2.4, 0.025, 0]'],
    ['status/root', '[2.4, 0.025, 0]'],
    ['status/stun', '[2.4, 0.9, 0]'],
    ['shield/hex', '[-2.4, 0.92, 0]'],
    ['shield/dome', '[-2.4, 0.92, 0]'],
    ['shield/bubble', '[-2.4, 0.92, 0]'],
    ['portal/mirror', '[0, 0.92, 0]'],
  ]) {
    await library.locator('[data-id="' + id + '"]').click();
    const code = await library.locator('#code').textContent();
    assert.ok(code.includes(id + ':') && code.includes(origin), code);
  }
  await library.locator('[data-id="portal/vertical"]').click();
  for (const [style, height] of [['realistic', '0.92'], ['toon', '0.025']]) {
    await library.getByLabel('Effect style', { exact: true }).selectOption(style);
    const code = await library.locator('#code').textContent();
    assert.ok(code.includes('[0, ' + height + ', 0]'), code);
  }
  console.log('PASS preview anchors');
  assert.deepEqual(faults, []);
  console.log('PASS library', registryCount);
  await library.close();
  for (const [width, height, spell, element] of [[320, 568, 'frost', 'ice'], [390, 844, 'fireball', 'fire']]) {
    const page = await context.newPage();
    await page.setViewportSize({ width, height });
    const initial = spell === 'frost' ? 'fireball' : 'frost';
    await page.goto(base + '?spell=' + initial + '&extra=discard#private');
    await page.waitForFunction(() => window.__ready);
    await page.getByText(spell === 'frost' ? 'Frost orb' : 'Fireball → burn').click();
    assert.equal(page.url(), base + '?spell=' + spell);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    const notice = page.getByRole('status', { name: 'Clipboard' });
    await page.getByRole('button', { name: 'Copy code', exact: true }).press('Enter');
    await notice.filter({ hasText: 'Code copied' }).waitFor();
    // Windows clipboard text uses CRLF even when the displayed snippet uses LF.
    const clipboardCode = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(clipboardCode.replaceAll('\r\n', '\n'), await page.locator('#code').innerText());
    await page.getByText('Copy link', { exact: true }).click();
    await page.getByText('Link copied', { exact: true }).waitFor();
    assert.equal(await notice.textContent(), 'Link copied');
    const link = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(link, page.url());
    const recipient = await context.newPage();
    await recipient.goto(link);
    await recipient.waitForFunction(() => window.__hits > 0);
    assert.ok((await recipient.locator('#code').innerText()).includes('orb:' + element));
    assert.equal(await recipient.locator('#ui button.on').count(), 0);
    console.log('PASS', spell, width, height);
    await recipient.close();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    assert.equal(await page.locator('.slots button').count(), 8);
    await page.keyboard.press('8');
    await page.waitForFunction(() => document.getElementById('code').textContent.includes('lightning_strike'));
    await page.mouse.move(90, 260);
    await page.mouse.down();
    await page.mouse.move(180, 300);
    await page.mouse.up();
    await page.mouse.dblclick(165, 250);
    await page.waitForFunction(() => window.__hits >= 2);
    const replay = await context.newPage();
    await replay.setViewportSize({ width, height });
    for (const [key, id, code] of [
      ['3', 'sun', 'sky_strike/orbital_beam:holy'], ['4', 'combo', 'slash/combo:lightning'],
      ['6', 'eclipse', 'sky_strike/eclipse:dark'], ['7', 'spikes', 'ground_slam/spikes:fire'], ['8', 'storm', 'sky_strike/lightning_strike'],
    ]) {
      await page.bringToFront();
      await page.keyboard.press(key);
      assert.equal(page.url(), base + '?spell=' + id);
      await page.getByText('Copy link', { exact: true }).click();
      const url = await page.evaluate(() => navigator.clipboard.readText());
      assert.equal(url, page.url());
      await replay.goto(url);
      await replay.waitForFunction(() => window.__ready);
      assert.ok((await replay.locator('#code').textContent()).includes(code));
      assert.equal(await replay.locator('#ui button.on').count(), 0);
      console.log('PASS', id, width, height);
    }
    await replay.close();
    for (const key of ['5']) {
      await page.keyboard.press(key);
      assert.equal(page.url(), base);
      assert.ok(await page.getByText('Copy link', { exact: true }).isHidden());
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
