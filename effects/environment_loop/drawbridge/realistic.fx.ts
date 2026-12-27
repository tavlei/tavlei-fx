// A timber drawbridge pauses upright to let boats pass. Blue ripples run across the lock between the gatehouses.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, streak, phases, colors } from '../../../spec/src/layers';
const period = 4.8;
const emitters: Emitter[] = [
  ...plot('lock_piers', period, 2.756),
  ...clockwork('span', 'bridge_leaf', period, 72, (t, a) => ({
    p: [-0.936, -0.373, 0],
    spin: [0, 0, 31 - 31 * Math.cos(a)],
  })),
  ...[-1, 1].flatMap((s, i) => [
    ...lamplight('watch_' + i, [s * 1.054, 0.439, 0.671], period, 0.826, pulseTone('#457dcd', '#c5ffff')),
    ...puffs(
      'chop_' + i,
      [-0.691 * s, -0.702, 0.571],
      0.047,
      period,
      1.469,
      [0.847 * s, 0.016, 0],
      [0.036, 0.134],
      swell('#daffff', '#5ac8fa'),
      streak(0.164, 2, 1.369),
      { rate: 18, noise: 0.071 },
    ),
  ]),
];
export default defineEffect({
  id: 'environment_loop/drawbridge',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 4.8,
  phases: phases(['loop', 4.8]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
