// A green walking beam rocks over the tide pipes, sending alternating splashes into the harbor.
import { nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 2.8;
const emitters: Emitter[] = [
  ...plot('tide_pump', period, 2.351),
  ...clockwork('beam', 'pump_beam', period, 56, (t, a) => ({
    p: [0, 0.316, 0.141],
    spin: [0, 0, 19 * Math.sin(a)],
  })),
  ...[-1, 1].flatMap((s, i) => [
    ...puffs(
      'water_' + i,
      [s * 0.717, -0.256, 0.612],
      0.047,
      period,
      0.577,
      [0, 0.169, 0.883],
      [0.058, 0.211],
      swell('#ecffff', '#43a9f7'),
      paint(sprite('zone_bubble'), 2, 1.451),
      { rate: 22, count: 2, speed: [0.218, 0.526], gravity: 5.614 },
    ),
    ...nib('pump_' + i, [s * 0.725, -0.26, 0.65], 0.68, 0.882, fade('#beffff', '#427cc8'), {
      phase: 'loop',
      time: 0.693 + i * 1.4,
    }),
  ]),
];
export default defineEffect({
  id: 'environment_loop/tide_pump',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 2.8,
  phases: phases(['loop', 2.8]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
