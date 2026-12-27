// Seven stars join across the floor, then leap out of the same vertices before the lines collapse.
import { cel, bands, pop, implode, out, ink } from '../../../spec/src/cels';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { circle, paint, streak, flat, phases, part, at, colors } from '../../../spec/src/layers';
const knots: Vec3[] = [
  [-1.12, 0.05, -0.44],
  [-0.77, 0.05, -0.13],
  [-0.39, 0.05, -0.09],
  [0.06, 0.05, 0.32],
  [0.18, 0.05, 0.79],
  [0.84, 0.05, 0.52],
  [1.04, 0.05, -0.17],
];
const emitters: Emitter[] = [
  cel({
    id: 'map',
    phase: 'anticipation',
    anchor: 'target',
    ground: true,
    map: 'astro_constellation',
    size: 2.91,
    lifetime: 1.52,
    sizeOverLifetime: [
      [0, 0.53],
      [0.26, 1],
      [0.75, 1],
      [1, 0.94],
    ],
    color: ink('#ffffff'),
  }),
  ...knots.flatMap((pos, i) =>
    at(
      pos,
      part({
        id: 'pin_' + i,
        phase: 'impact',
        size: 0.26,
        lifetime: 0.85,
        velocity: [pos[0] * 0.48, 2.3 + 0.29 * (i % 3), pos[2] * 0.48],
        gravity: 4.8,
        color: bands([0, '#fffde1'], [0.24, '#ffcc54'], [0.78, '#6443ea']),
        sizeOverLifetime: pop,
        render: paint('star', 2),
      }),
      i * 0.031,
    ),
  ),
  part({
    id: 'sparks',
    phase: 'impact',
    count: 41,
    size: [0.026, 0.083],
    lifetime: [0.45, 0.94],
    shape: circle(0.61),
    speed: [0.6, 1.03],
    velocity: [0, 0.73, 0],
    color: bands([0, '#f7f1ff'], [0.24, '#54cff9'], [0.76, '#493ce0']),
    sizeOverLifetime: implode,
    render: streak(0.056, 1, 1, 'disc'),
  }),
  part({
    id: 'echo',
    phase: 'impact',
    time: 0.08,
    size: 3,
    lifetime: 0.7,
    color: ink('#7b61f7'),
    sizeOverLifetime: out,
    render: flat('ring_hard', -1),
  }),
];
export default defineEffect({
  id: 'nova/constellation',
  style: 'toon',
  taxonomy: { role: 'nova', attach: ['caster', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 68,
  duration: 1.96,
  phases: phases(['anticipation', 0.51], ['impact', 0.84], ['linger', 1.46], ['dissipation', 1.96]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
  rigView: 'elevated',
});
