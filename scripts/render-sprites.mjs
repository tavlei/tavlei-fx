// Run after building the mixer, catalog and review collection. The exact
// browser download is the source for each atlas. No external requests.
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join, sep } from 'node:path';
import { PNG } from 'pngjs';
import { strFromU8, unzipSync } from 'three/addons/libs/fflate.module.js';
import assert from 'node:assert/strict';
import { layer, label, indexOf, serialize } from '../examples/mixer/mix.mjs';
const groups = {
  Impact: [
    'slash/arc/toon',
    'slash/flurry/realistic',
    'impact/critical/toon',
    'explosion/large/realistic',
    'explosion/void_bloom/toon',
    'ground_slam/frozen_spires/toon',
  ],
  Arcana: [
    'aura/crescent_wings/toon',
    'aura/wings/realistic',
    'portal/snow_globe/toon',
    'portal/infernal_gate/toon',
    'cast/tome/realistic',
    'cast/frost_crown/toon',
  ],
  Support: [
    'heal/bloom/toon',
    'heal/potion/realistic',
    'shield/astrolabe/toon',
    'shield/glacier/toon',
    'shield/tide_shell/toon',
    'shield/honeycomb/toon',
  ],
  Rewards: [
    'level_up/achievement/realistic',
    'level_up/rank_up/realistic',
    'pickup/pearl/toon',
    'pickup/battery/toon',
    'pickup/weapon_drop/realistic',
    'celebration/coin_shower/realistic',
  ],
  Wildlife: [
    'summon/familiar/realistic',
    'summon/snowy_owl/realistic',
    'summon/moon_bat/realistic',
    'summon/sun_lion/realistic',
    'summon/pearl_koi/realistic',
    'summon/snow_hare/realistic',
  ],
  Fireworks: [
    'celebration/peony_shell/realistic',
    'celebration/lucky_cat/realistic',
    'celebration/ringed_planet/realistic',
    'celebration/heart_shell/realistic',
    'celebration/gold_willow/realistic',
    'celebration/triple_finale/realistic',
  ],
  Village: [
    'environment_loop/windmill/realistic',
    'environment_loop/clocktower/realistic',
    'environment_loop/airship/realistic',
    'environment_loop/floating_cottage/realistic',
    'environment_loop/steam_train/realistic',
    'environment_loop/fair_wheel/realistic',
  ],
  Devices: [
    'zone/rail_saw/realistic',
    'zone/arc_fence/realistic',
    'zone/spiked_pendulum/realistic',
    'zone/magnetic_well/realistic',
    'zone/stamp_press/realistic',
    'zone/serpent_darts/realistic',
  ],
  Eruptions: [
    'aoe/glacial_shelf/realistic',
    'aoe/kraken_pool/realistic',
    'aoe/sun_ziggurat/realistic',
    'aoe/cobra_strike/realistic',
    'aoe/spore_burst/realistic',
    'aoe/siege_keep/realistic',
  ],
  Gateways: [
    'portal/sunset_strait/realistic',
    'portal/boreal_pass/realistic',
    'portal/planetarium/realistic',
    'portal/hive_relay/realistic',
    'portal/city_in_clouds/realistic',
    'portal/prism_corridor/realistic',
  ],
  Vortices: [
    'vortex/torus_knot/realistic',
    'vortex/wingbeats/realistic',
    'vortex/event_horizon/realistic',
    'vortex/jellyfish/realistic',
    'vortex/clockface/realistic',
    'vortex/hourglass/realistic',
  ],
  Treasures: [
    'pickup/pocket_watch/realistic',
    'pickup/lucky_die/realistic',
    'pickup/book_of_dusk/realistic',
    'pickup/sea_message/realistic',
    'pickup/ruby_circlet/realistic',
    'pickup/moon_mandolin/realistic',
  ],
  Workshops: [
    'environment_loop/pottery/realistic',
    'environment_loop/weavers_loom/realistic',
    'environment_loop/apple_press/realistic',
    'environment_loop/stamping_press/realistic',
    'environment_loop/tailor/realistic',
    'environment_loop/brewery/realistic',
  ],
  Commerce: [
    'environment_loop/bank_vault/realistic',
    'environment_loop/apothecary/realistic',
    'environment_loop/fish_market/realistic',
    'environment_loop/flower_stall/realistic',
    'environment_loop/sorting_office/realistic',
    'environment_loop/roadside_inn/realistic',
  ],
  Landmarks: [
    'environment_loop/sun_temple/realistic',
    'environment_loop/moon_library/realistic',
    'environment_loop/star_market/realistic',
    'environment_loop/puppet_stage/realistic',
    'environment_loop/hot_spring/realistic',
    'environment_loop/tollgate/realistic',
  ],
  Countryside: [
    'environment_loop/bee_farm/realistic',
    'environment_loop/stable/realistic',
    'environment_loop/weather_vane/realistic',
    'environment_loop/watch_lantern/realistic',
    'environment_loop/plant_nursery/realistic',
    'environment_loop/snow_station/realistic',
  ],
};
const base = 'https://tavlei.github.io/tavlei-fx/';
const dist = resolve(process.argv[2] ?? 'out');
const target = resolve(process.argv[3] ?? 'out/sprites');
const load = (p) => JSON.parse(readFileSync(p, 'utf8'));
const library = indexOf([...load(join(dist, 'mix/library.json')), ...load(join(dist, 'preview/index.json'))]);
const list = [];
for (const [group, slugs] of Object.entries(groups))
  for (const slug of slugs) {
    const data = library.get(slug);
    assert.ok(data, slug);
    const row = layer(library, slug, data.element);
    const href = base + 'mix/?' + serialize([row], 'studio');
    const name = slug.replaceAll('/', '-').replaceAll('_', '-');
    assert.ok(!list.some((r) => r.name === name), slug);
    list.push({
      name,
      group,
      slug,
      title: label(data.variant),
      href,
      pr: data.pr,
      duration: data.duration,
      kind: data.lifecycle,
      element: data.element,
      style: data.style,
    });
  }
const browser = await chromium.launch({
  args: ['--mute-audio', '--enable-unsafe-swiftshader', '--use-angle=metal'],
});
try {
  const ctx = await browser.newContext({
    viewport: { width: 1150, height: 800 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
  });
  await ctx.route('**/*', (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const rel = new URL(url).pathname.slice(new URL(base).pathname.length);
    const path = resolve(dist, rel.endsWith('/') ? rel + 'index.html' : rel);
    if (!path.startsWith(dist + sep) || !existsSync(path)) return route.abort();
    return route.fulfill({ path });
  });
  for (const [i, item] of list.entries()) {
    const dir = join(target, 'sheets', item.name);
    mkdirSync(dir, { recursive: true });
    const page = await ctx.newPage();
    const errors = [];
    page.setDefaultTimeout(20000);
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 184)));
    try {
      await page.goto(item.href);
      await page.waitForFunction(
        () => document.querySelectorAll('.track').length === 1 && !document.querySelector('.status'),
      );
      await page.getByRole('button', { name: 'Sprite sheet' }).click();
      const panel = page.getByRole('dialog');
      await page.waitForFunction(() => document.querySelector('dialog[open] .solid:not(:disabled)'));
      const pending = page.waitForEvent('download');
      await panel.getByRole('button', { name: 'Save sprites' }).click();
      const files = unzipSync(readFileSync(await (await pending).path()));
      const atlas = JSON.parse(strFromU8(files['effect.json']));
      const png = PNG.sync.read(Buffer.from(files['effect.png']));
      assert.equal(png.width, 1536);
      assert.equal(png.height, 1536);
      assert.equal(atlas.animations.effect.length, 36);
      const poster = new PNG({ width: 256, height: 256 });
      let best = 0,
        lit = 0,
        edge = 0;
      for (const { frame: f } of Object.values(atlas.frames)) {
        let visible = 0,
          cut = 0;
        for (let y = 0; y < 256; y++)
          for (let x = 0; x < 256; x++) {
            const a = png.data[4 * ((y + f.y) * 1536 + x + f.x) + 3];
            if (a > 48) visible += a;
            if (a > 93 && (!x || !y || x === 255 || y === 255)) cut++;
          }
        if (visible > best) {
          PNG.bitblt(png, poster, f.x, f.y, 256, 256, 0, 0);
          best = visible;
        }
        if (visible > 0) lit++;
        edge = Math.max(edge, cut);
      }
      assert.ok(lit >= 4 && best > 10000, item.slug + ' has too few visible frames');
      assert.deepEqual(errors, []);
      for (const file of ['effect.png', 'effect.json', 'README.md', 'Preview.html'])
        writeFileSync(join(dir, file), files[file]);
      for (const file of ['LICENSE.txt', 'DEPENDENCIES.txt', 'pixi.mjs'])
        writeFileSync(join(target, file), files[file]);
      writeFileSync(join(dir, 'poster.png'), PNG.sync.write(poster));
      console.log(i + 1, item.slug, lit, 'lit, edge', edge);
    } finally {
      await page.close();
    }
  }
  writeFileSync(join(target, 'index.json'), JSON.stringify(list, null, 2) + '\n');
} finally {
  await browser.close();
}
