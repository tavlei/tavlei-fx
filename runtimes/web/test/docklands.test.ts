// A hollow sample can hide between two reference renders, especially on
// multi-part machines. Count every joint independently, including the wrap.
import { expect, it } from 'vitest';
import { Scene } from 'three';
import { playFx } from '../src/effect';
import { readFileSync } from 'node:fs';
import type { Fxir } from '@tavlei-fx/spec';

const cases = [
  ['cargo_crane', ['load', 'rope']],
  ['drawbridge', ['span']],
  ['signal_box', ['arm']],
  ['sawmill', ['blade']],
  ['mine_lift', ['cage', 'cable']],
  ['tide_pump', ['beam']],
  ['dyer_shop', ['rack']],
  ['bakery', ['pretzel']],
  ['relay_station', ['dish']],
  ['glasshouse', ['spire']],
  ['pouring_furnace', ['bowl']],
  ['ferry_crossing', ['boat']],
  ['mail_plane', ['wing', 'prop']],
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
