// Four travelling faults race away from a common centre. Secondary jets erupt in sequence along each path and the ground cools from the edges inwards.
import { plume } from '../../../spec/src/debris';
import { tongues } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  fade,
  swell,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  stroke,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const faults = ring(
  4,
  (a, i) => {
    const start = radial(a, 0.028, 0.046),
      end = radial(a, 1.435, 0.056);
    return [
      ...stroke('fault_' + i, 'impact', start, end, 0.45, 1.89, fade('#ff9128', '#6e2d15'), {
        texture: sprite('pressure_pick'),
        order: -2,
      }),
      ...stroke('ember_' + i, 'impact', start, end, 0.078, 1.34, fade('#ffe884', '#b03912'), {
        texture: sprite('pressure_core'),
        order: -1,
      }),
      ...[0.38, 0.771, 1.146].flatMap((r, j) =>
        at(
          radial(a, r, 0.072),
          part({
            id: 'jump_' + i + '_' + j,
            phase: 'impact',
            lifetime: 0.74,
            count: 7,
            velocity: radial(a, 0.22, 1.15 + j * 0.14),
            speed: [0.25, 0.61],
            shape: sphere(0.064),
            gravity: 2.95,
            size: [0.031, 0.086],
            color: fade('#fff8c3', '#ff671c'),
            render: streak(0.126, 2, 1.42),
          }),
          0.053 + 0.127 * j,
        ),
      ),
    ];
  },
  0.035,
);
const emitters: Emitter[] = [
  part({
    id: 'signal',
    phase: 'telegraph',
    size: 1.13,
    lifetime: 0.377,
    color: swell('#ff6a1b', '#ffd37d'),
    render: flat(sprite('pit_star')),
  }),
  ...faults,
  ...tongues('lance', 4, 2.36, 0.32, 0.604, fade('#fffaa2', '#fc6013'), 0.035),
  part({
    id: 'flame',
    phase: 'impact',
    size: 1.44,
    lifetime: 0.76,
    color: fade('#fff9c4', '#fc6021'),
    render: paint(sprite('contact_burst'), 2, 1.26),
  }),
  plume('soot', 'smoke_wisp', swell('#ae8474', '#847580'), 1.83, 1.84, 0.134, [0.068, 0.33, 0.044], 0.71),
];
export default defineEffect({
  id: 'aoe/cross',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 2.47,
  phases: phases(['telegraph', 0.29], ['impact', 1.06], ['linger', 1.64], ['dissipation', 2.47]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    lightning: {
      flame: fade('#e1ffff', '#5471ef'),
      ...Object.fromEntries(Array.from({ length: 4 }, (_, i) => ['fault_' + i, fade('#8fdfff', '#2356b8')])),
      ...Object.fromEntries(Array.from({ length: 4 }, (_, i) => ['lance_' + i, fade('#a6f8ff', '#6b7ed3')])),
    },
  }),
  emitters,
  rigView: 'elevated',
});
