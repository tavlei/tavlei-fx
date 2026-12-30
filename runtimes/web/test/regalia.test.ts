// Check the moving part between reference frames and across a restart.
import { expect, it } from 'vitest';
import { Scene } from 'three';
import { playFx } from '../src/effect';
import { readFileSync } from 'node:fs';
import type { Fxir } from '@tavlei-fx/spec';

const cases = [
  ['seraph_fan', ['mantle']],
  ['gear_halo', ['mantle']],
  ['charmed_moons', ['mantle']],
  ['beetle_shell', ['mantle']],
  ['opal_spearwall', ['mantle']],
  ['octane_wings', ['mantle']],
  ['thorn_mandala', ['mantle']],
  ['clock_hands', ['mantle']],
  ['coral_antlers', ['mantle']],
  ['luminous_veil', ['mantle']],
  ['scarlet_blades', ['mantle']],
  ['frozen_collar', ['mantle']],
  ['papercraft_flock', ['mantle']],
  ['brazen_bells', ['mantle']],
  ['silver_web', ['mantle']],
  ['sand_compass', ['mantle']],
  ['sky_fins', ['mantle']],
  ['saffron_flower', ['mantle']],
  ['hanging_lamps', ['mantle']],
  ['atom_cage', ['mantle']],
  ['solar_jaws', ['mantle']],
  ['acorn_chain', ['mantle']],
  ['snow_spindle', ['mantle']],
  ['hive_suns', ['mantle']],
] as const;
for (const [name, joints] of cases)
  it('keeps ' + name + ' assembled at every tick', () => {
    const file = new URL('../../../effects/aura/' + name + '/realistic.fx.json', import.meta.url);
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
