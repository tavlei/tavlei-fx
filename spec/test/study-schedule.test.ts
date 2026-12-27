// A root burst is emitted only while its named phase is active. Leave a
// complete fixed tick after the last key. Child systems own their clocks.
import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import type { Fxir } from '../src/fxir';
const studies = [
  'aoe/cage/realistic',
  'celebration/gold_willow/realistic',
  'celebration/lotus_firework/realistic',
  'celebration/lucky_cat/realistic',
  'celebration/meteor_curtain/realistic',
  'celebration/peony_shell/realistic',
  'celebration/ringed_planet/realistic',
  'celebration/sun_wheel/realistic',
  'celebration/whistling_bees/realistic',
  'heal/mana_restore/realistic',
  'heal/rain/realistic',
  'heal/revive/realistic',
  'projectile/flying_bell/realistic',
  'shield/absorb/realistic',
  'summon/bumblebee/realistic',
  'summon/dawn_stag/realistic',
  'summon/forest_hedgehog/realistic',
  'summon/frost_hound/realistic',
  'summon/jade_turtle/realistic',
  'summon/masked_scout/realistic',
  'summon/meteor_ram/realistic',
  'summon/moon_bat/realistic',
  'summon/pearl_koi/realistic',
  'summon/reef_horse/realistic',
  'summon/snow_hare/realistic',
  'summon/snowy_owl/realistic',
  'summon/sun_lion/realistic',
  'telegraph/cross/realistic',
];
for (const slug of studies)
  it('gives every scheduled burst a live step in ' + slug, () => {
    const fx = JSON.parse(
      readFileSync(new URL('../../effects/' + slug + '.fx.json', import.meta.url), 'utf8'),
    ) as Fxir;
    const inactive: string[] = [];
    for (const e of fx.emitters) {
      if (e.sub || !e.phase) continue;
      const phase = fx.phases.find((p) => p.name === e.phase)!;
      for (const b of e.bursts) if (b.time + 1 / 60 > phase.end - phase.start + 1e-6) inactive.push(e.id);
    }
    expect(inactive).toEqual([]);
  });
