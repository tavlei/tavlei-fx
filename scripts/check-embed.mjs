// After the catalog, player and optional draft gallery have been built.
// Load the actual copied iframe under an unrelated origin, with no network.
import { publicText } from '../site/public/labels.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { embedTag, parseSelection } from '../examples/embed/links.mjs';

const root = 'https://tavlei.github.io/tavlei-fx/';
const host = 'https://example.invalid/article';
const dist = resolve(process.argv[2] ?? 'out');
const failures = [];
const browser = await chromium.launch({
  args: ['--mute-audio', '--enable-unsafe-swiftshader', '--use-angle=metal'],
});
for (const invalid of [
  'fx=../x/a',
  'fx=unknown',
  'fx=/a/b/c',
  'fx=%3Cscript%3E/a/b',
  'fx=a/b/c%2Fd',
  'fx=a/b/c&element=%22%3E',
  'fx=a/b/c&element=../bad',
  'fx=a/b/c&element=a%26b',
])
  assert.equal(parseSelection(new URLSearchParams(invalid)), undefined);

assert.equal(parseSelection(new URLSearchParams('fx=a/b/c&stage=../x')).stage, '');
assert.equal(embedTag('a/b/c', 'ice', { stage: 'unknown' }), embedTag('a/b/c', 'ice'));

async function check({
  path,
  slug,
  palette,
  review = false,
  locale = 'en',
  compound = false,
  mesh = false,
  disable = false,
  manual = false,
  stage = '',
}) {
  const page = await browser.newPage({ viewport: { width: 930, height: 790 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  page.on('pageerror', (err) => failures.push(err.message));
  await page.addInitScript(
    ({ manual, disable }) => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText(text) {
            if (manual) throw Error('No clipboard');
            window.copied = text;
          },
        },
      });
      if (disable) HTMLCanvasElement.prototype.getContext = () => null;
    },
    { manual, disable },
  );
  let snippet;
  const requests = [];
  await page.route('**/*', (route) => {
    const href = route.request().url();
    if (href === host)
      return route.fulfill({
        contentType: 'text/html',
        body: '<style>body{margin:0}iframe{display:block}</style>' + snippet,
      });
    if (!href.startsWith(root)) {
      failures.push(href);
      return route.abort();
    }
    const file = new URL(href).pathname.slice(new URL(root).pathname.length);
    const abs = resolve(dist, file.endsWith('/') ? file + 'index.html' : file);
    assert.ok(abs.startsWith(dist + sep) && existsSync(abs), file);
    requests.push(file);
    return route.fulfill({ path: abs });
  });
  if (path) {
    await page.goto(root + path);
    if (!disable) {
      await page.locator('#day').click();
      if (stage) {
        const menu = page.locator('#setting');
        await menu.selectOption('harbor');
        assert.ok(await page.locator('#day').isHidden());
        await menu.selectOption('');
        assert.equal(new URL(page.url()).searchParams.has('stage'), false);
        assert.ok(await page.locator('#day').isVisible());
        await menu.selectOption(stage);
        assert.equal(new URL(page.url()).searchParams.get('stage'), stage);
        await page.reload();
        await page.locator('#setting').waitFor();
        assert.equal(await menu.inputValue(), stage);
        assert.ok(await page.locator('#day').isHidden());
      }
    }
    await page.click('#embed');
    if (manual) {
      const field = page.locator(review ? '#link' : '#manual');
      await field.waitFor();
      snippet = await field.inputValue();
    } else {
      await page.waitForFunction(() => window.copied);
      snippet = await page.evaluate(() => window.copied);
    }
    assert.equal(
      snippet,
      embedTag(slug, palette, { review, lang: locale, stage, light: !disable && !stage }),
    );
  } else snippet = embedTag(slug, palette, { review });
  requests.length = 0;
  await page.goto(host);
  const element = page.frameLocator('iframe');
  const open = element.locator('#open');
  await open.waitFor();
  assert.ok(
    (await open.getAttribute('href')).startsWith(
      review ? '../preview/' : '../catalog/' + locale + '/effects/',
    ),
  );
  if (stage) assert.equal(new URL(await open.getAttribute('href'), root).searchParams.get('stage'), stage);
  const poster = element.locator('img');
  await poster.waitFor();
  await poster.evaluate((i) => i.decode());
  assert.ok(await poster.evaluate((i) => i.naturalWidth > 0));
  if (slug === 'projectile/orb/toon' && palette === 'ice')
    assert.match(await poster.getAttribute('src'), /catalog\/thumbs\/projectile\/orb\/toon\.ice\.png$/);
  assert.ok(
    !requests.some((file) => file.endsWith('scene.js') || file.includes('data/')),
    'Motion reduction should start with a still',
  );
  await element.locator('#play').click();
  if (disable) {
    await element.getByText(publicText[locale].offline).waitFor();
    assert.ok(await poster.isVisible());
  } else {
    const canvas = element.locator('canvas');
    await canvas.waitFor();
    assert.ok(requests.includes((review ? 'preview/' : 'catalog/') + 'data/' + slug + '.json'));
    const files = requests.filter((s) => s.includes('/assets/'));
    if (mesh) assert.ok(files.some((s) => s.endsWith('.mesh.json')));
    assert.ok(files.every((s) => s.startsWith(review ? 'preview/' : 'catalog/')));
    assert.equal(await element.locator('#hit').isVisible(), compound);
    if (compound) await element.locator('#hit').click();
    await element.locator('#play').click();
    assert.equal(await element.locator('#play').getAttribute('aria-label'), publicText[locale].play);
    await element.locator('#replay').click();
    assert.equal(await element.locator('#play').getAttribute('aria-label'), publicText[locale].pause);
    await canvas.press('Home');
    for (const w of [200, 320, 800]) {
      await page.setViewportSize({ width: w, height: 440 });
      assert.ok(
        await canvas.evaluate(
          (el) => document.documentElement.scrollWidth <= innerWidth && el.clientWidth <= innerWidth,
        ),
      );
    }
  }
  await page.close();
  console.log('Passed', slug, disable ? 'poster fallback' : 'interactive');
}
try {
  const orb = 'projectile/orb/toon';
  await check({
    path: 'catalog/ru/effects/projectile/orb/?style=toon&element=ice',
    slug: orb,
    palette: 'ice',
    locale: 'ru',
    stage: 'duel',
  });
  await check({
    path: 'catalog/ja/effects/projectile/orb/?style=toon&element=ice',
    slug: orb,
    palette: 'ice',
    locale: 'ja',
    disable: true,
    manual: true,
  });
  if (existsSync(resolve(dist, 'preview/index.json'))) {
    const entries = JSON.parse(readFileSync(resolve(dist, 'preview/index.json'), 'utf8'));
    for (const slug of [
      'status/overheat/realistic',
      'summon/familiar/realistic',
      'projectile/tide_ray/toon',
      'spawn/raise_windmill/toon',
      'explosion/gatehouse_breach/toon',
      'spawn/swallow_flush/toon',
      'spawn/crane_pair/toon',
      'spawn/roost_bats/toon',
      'spawn/meadow_wake/toon',
      'movement/snow_print/toon',
      'movement/mud_print/toon',
      'movement/fox_print/toon',
      'movement/hoof_print/toon',
      'death/apple_fall/toon',
      'death/spruce_fall/toon',
      'death/birch_fall/toon',
      'death/cherry_fall/toon',
      'spawn/raise_shell_opera/toon',
      'explosion/shell_opera_fall/toon',
      'spawn/raise_crab_cannery/toon',
      'explosion/crab_cannery_burst/toon',
      'spawn/raise_whale_dock/toon',
      'explosion/whale_dock_breach/toon',
      'spawn/raise_tide_clock/toon',
      'explosion/tide_clock_shatter/toon',
      'ground_slam/forge_press/toon',
      'ground_slam/iris_spikes/toon',
      'ground_slam/twin_bumpers/toon',
      'ground_slam/thunder_idol/toon',
      'spawn/maple_drawbridge/toon',
      'spawn/sun_turntable/toon',
      'spawn/pine_tram/toon',
      'spawn/quarry_lift/toon',
      'level_up/harbor_beacon/toon',
      'level_up/lily_spring/toon',
      'level_up/clock_hall/toon',
      'level_up/sky_harbor/toon',
      'spawn/waffle_roost/toon',
      'spawn/snow_cone/toon',
      'spawn/panda_steamer/toon',
      'spawn/popcorn_parade/toon',
      'impact/clack_crab/toon',
      'impact/puffer_blimp/toon',
      'impact/spring_ram/toon',
      'impact/copper_snail/toon',
      'summon/koi_spout/toon',
      'summon/acorn_sling/toon',
      'summon/prism_spire/toon',
      'summon/storm_belfry/toon',
      'spawn/finch_lever/toon',
      'spawn/lily_plate/toon',
      'spawn/sun_mirror/toon',
      'spawn/owl_door/toon',
      'spawn/ridge_tent/toon',
      'spawn/orchard_cart/toon',
      'spawn/cuckoo_tower/toon',
      'spawn/moon_stage/toon',
      'spawn/coin_coffer/toon',
      'spawn/lotus_geode/toon',
      'spawn/sun_shrine/toon',
      'spawn/mimic_snap/toon',
    ]) {
      const row = entries.find((r) => r.slug === slug);
      if (!row) continue;
      const palette = row.elements.at(-1);
      await check({
        path: 'preview/?fx=' + encodeURIComponent(slug) + '&element=' + palette,
        slug,
        palette,
        review: true,
        compound: row.lifecycle === 'compound',
        mesh: true,
        manual: slug.startsWith('summon/'),
        stage: slug.startsWith('status/') ? 'mage' : '',
      });
    }
  }
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}
