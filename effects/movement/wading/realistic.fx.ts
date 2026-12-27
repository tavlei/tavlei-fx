// Three alternating steps cut V-shaped wakes through shallow water. Small droplets catch the light at the edges.
import { imprint } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  clip,
  sheet,
  bounce,
  fade,
  swell,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const foam = fade('#bce9fa', '#4683a1'),
  wake = swell('#74d3eb', '#4e8ec7');
const emitters: Emitter[] = [
  ...ring(3, (a, i) => {
    const s = i % 2 ? 1 : -1,
      t = i * 0.331;
    const p: Vec3 = [-0.727 + i * 0.696, 0.097, 0.171 * s];
    return [
      ...imprint('wake_' + i, p, 'wake', 1.722, wake, 1.073, { time: t, tilt: -8 * s }),
      ...at(
        p,
        part({
          id: 'ripple_' + i,
          phase: 'anticipation',
          size: 1.511,
          lifetime: 1.023,
          sizeOverLifetime: [
            [0, 0.053],
            [0.32, 0.721],
            [1, 1.09],
          ],
          color: foam,
          render: flat(sprite('pressure_lip'), -1, 1.25),
        }),
        t + 0.011,
      ),
      ...at(
        [p[0], 0.238, p[2]],
        part({
          id: 'crest_' + i,
          phase: 'anticipation',
          size: 1.316,
          rotation: -11 * s,
          lifetime: 0.871,
          textureSheet: sheet,
          color: fade('#ffffff'),
          render: paint(clip('water_splash_r5_s702'), 2, 1.112),
        }),
        t,
      ),
      ...at(
        p,
        part({
          id: 'drops_' + i,
          phase: 'anticipation',
          count: 37,
          lifetime: [0.276, 0.711],
          shape: sphere(0.061),
          speed: [0.45, 1.23],
          velocity: [-0.374, 1.893, 0.421 * s],
          gravity: 7.512,
          collision: { ...bounce, bounce: 0.118 },
          size: [0.022, 0.055],
          color: foam,
          render: streak(0.042, 3, 1.334),
        }),
        t,
      ),
    ];
  }),
];
export default defineEffect({
  id: 'movement/wading',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 2.067,
  phases: phases(['anticipation', 0.956], ['release', 1.19], ['dissipation', 2.067]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
