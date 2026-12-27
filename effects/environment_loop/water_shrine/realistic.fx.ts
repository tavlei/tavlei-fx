// Two ribbons descend from blue eaves into stone bowls as the windows of a three-storey shrine light up.
import { nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, glow, streak, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('spring_tower', period, 2.757),
  ...[-1, 1].flatMap((s, i) => [
    ...puffs(
      'fall_' + i,
      [0.676 * s, -0.094, 0.537],
      0.026,
      period,
      0.386,
      [0.362 * s, -0.12, 0.012],
      [0.075, 0.146],
      swell('#caffff', '#3387ef'),
      streak(0.168, 2, 1.44),
      { rate: 42, gravity: 7.746, count: 2 },
    ),
    ...puffs(
      'mist_' + i,
      [0.792 * s, -0.392, 0.374],
      0.136,
      period,
      0.641,
      [0.047 * s, 0.344, 0.064],
      [0.055, 0.138],
      swell('#cffffa', '#42ccff'),
      glow(1.413, 3),
      { rate: 26, speed: [0.29, 0.679], gravity: 2.493 },
    ),
  ]),
  ...[0, 1, 2].flatMap((i) =>
    nib('window_' + i, [0, -0.37 + 0.63 * i, 0.617 - 0.089 * i], 0.89, 0.927, fade('#cbffff', '#5fb2ff'), {
      phase: 'loop',
      time: 0.812 * i,
      texture: 'soft_circle',
    }),
  ),
];
export default defineEffect({
  id: 'environment_loop/water_shrine',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
