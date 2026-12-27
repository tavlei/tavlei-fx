// Check the moving part between reference frames and across a restart.
import { expect, it } from 'vitest';
import { Scene } from 'three';
import { playFx } from '../src/effect';
import { readFileSync } from 'node:fs';
import type { Fxir } from '@tavlei-fx/spec';

const cases = [
  ['cloud_inn', ['joint']],
  ['milk_coop', ['joint']],
  ['granite_pit', ['joint']],
  ['butterfly_lodge', ['joint']],
  ['red_pass', ['joint']],
  ['coal_slope', ['joint']],
  ['winter_mill', ['joint']],
  ['tea_terrace', ['joint']],
  ['maple_temple', ['joint']],
  ['feather_archive', ['joint']],
  ['pumpkin_loft', ['joint']],
  ['cloud_seer', ['joint']],
  ['sundial_house', ['joint']],
  ['copper_forge', ['joint']],
  ['falcon_roost', ['joint']],
  ['opal_chapel', ['joint']],
  ['mist_bridge', ['joint']],
  ['lunar_aquarium', ['joint']],
  ['berry_cottage', ['joint']],
  ['echo_hall', ['joint']],
  ['pine_yard', ['joint']],
  ['sapphire_silo', ['joint']],
  ['mushroom_mill', ['joint']],
  ['stone_zipline', ['joint']],
  ['silver_nest', ['joint']],
  ['wind_turbine', ['joint']],
  ['cliff_monastery', ['joint']],
  ['hill_tram', ['joint']],
  ['forest_express', ['joint']],
  ['harbor_bus', ['joint']],
  ['snow_rescue', ['joint']],
  ['orchard_cart', ['joint']],
  ['race_pit', ['joint']],
  ['canal_metro', ['joint']],
  ['dune_buggy', ['joint']],
  ['pearl_junk', ['joint']],
  ['reef_sub', ['joint']],
  ['river_paddle', ['joint']],
  ['harbor_tug', ['joint']],
  ['port_lock', ['joint']],
  ['islet_skiff', ['joint']],
  ['canal_gondola', ['joint']],
  ['kayak_race', ['joint']],
  ['medevac_pad', ['joint']],
  ['twin_lift', ['joint']],
  ['storm_kite', ['joint']],
  ['ridge_glider', ['joint']],
  ['signal_blimp', ['joint']],
  ['cargo_drop', ['joint']],
  ['runway_beacon', ['joint']],
  ['orbital_shuttle', ['joint']],
  ['orbital_radar', ['joint']],
  ['launch_bay', ['joint']],
  ['power_pylon', ['joint']],
  ['ice_drill', ['joint']],
  ['solar_tracker', ['joint']],
  ['pressure_gate', ['joint']],
  ['fusion_lab', ['joint']],
  ['scout_pad', ['joint']],
  ['freight_bot', ['joint']],
  ['thermal_vent', ['joint']],
  ['docking_clamp', ['joint']],
  ['cargo_sling', ['joint']],
  ['relay_dish', ['joint']],
  ['ore_separator', ['joint']],
  ['rescue_beacon', ['joint']],
  ['listening_array', ['joint']],
  ['radio_silo', ['joint']],
  ['plasma_hammer', ['joint']],
  ['colony_centrifuge', ['joint']],
  ['airlock_stairs', ['joint']],
  ['transfer_pipe', ['joint']],
  ['bio_foundry', ['joint']],
  ['scanner_arch', ['joint']],
  ['hydrogen_stack', ['joint']],
  ['tiered_pagoda', ['joint']],
  ['sun_ziggurat', ['joint']],
  ['rose_chapel', ['joint']],
  ['suspended_viaduct', ['joint']],
  ['garden_minaret', ['joint']],
  ['cloud_keep', ['joint']],
  ['pearl_rotunda', ['joint']],
  ['fire_watch', ['joint']],
  ['basalt_oracle', ['joint']],
  ['stone_aqueduct', ['joint']],
  ['star_museum', ['joint']],
  ['meadow_shrine', ['joint']],
  ['hill_fort', ['joint']],
  ['saffron_arch', ['joint']],
  ['midnight_stage', ['joint']],
  ['wind_harp', ['joint']],
  ['crystal_reservoir', ['joint']],
  ['ice_citadel', ['joint']],
  ['lotus_court', ['joint']],
  ['amber_colossus', ['joint']],
  ['ribbon_lift', ['joint']],
  ['lunar_bridge', ['joint']],
  ['hourglass_hall', ['joint']],
  ['dragon_gate', ['joint']],
  ['bank_vault', ['joint']],
  ['pottery', ['joint']],
  ['apothecary', ['joint']],
  ['bee_farm', ['joint']],
  ['puppet_stage', ['joint']],
  ['sorting_office', ['joint']],
  ['stable', ['joint']],
  ['weather_vane', ['joint']],
  ['weavers_loom', ['joint']],
  ['apple_press', ['joint']],
  ['fish_market', ['joint']],
  ['hot_spring', ['joint']],
  ['moon_library', ['joint']],
  ['watch_lantern', ['joint']],
  ['flower_stall', ['joint']],
  ['brewery', ['joint']],
  ['tollgate', ['joint']],
  ['tailor', ['joint']],
  ['roadside_inn', ['joint']],
  ['sun_temple', ['joint']],
  ['stamping_press', ['joint']],
  ['star_market', ['joint']],
  ['plant_nursery', ['joint']],
  ['snow_station', ['joint']],
] as const;
for (const [name, joints] of cases)
  it('keeps ' + name + ' assembled at every tick', () => {
    const file = new URL('../../../effects/environment_loop/' + name + '/realistic.fx.json', import.meta.url);
    const fx = JSON.parse(readFileSync(file, 'utf8')) as Fxir;
    for (const e of fx.emitters) {
      if (e.render.mesh) e.render.mesh = { procedural: 'quad' };
      e.render.texture = 'soft_circle';
    }
    const index = joints.map((prefix) =>
      fx.emitters.flatMap((e, i) => (e.render.mesh && e.id.startsWith(prefix + '_') ? [i] : [])),
    );
    const instance = playFx(fx, { from: [0, 1, 0], to: [0, 1, 0], seed: fx.seed });
    const systems = (instance as unknown as { systems: { particleNum: number }[] }).systems;
    new Scene().add(instance.object);
    try {
      const broken: string[] = [];
      for (let f = 1; f <= fx.duration * 120 + 9; f++) {
        instance.step(1 / 60);
        if (f <= 4) continue;
        for (const [k, rows] of index.entries()) {
          const n = rows.reduce((count, i) => count + systems[i]!.particleNum, 0);
          if (n !== 1) broken.push(`${joints[k]} at frame ${f} has ${n} poses`);
        }
      }
      expect(broken.slice(0, 5)).toEqual([]);
    } finally {
      instance.dispose();
    }
  });
