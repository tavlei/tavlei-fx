// Twin crescent blades sweep a low circle around a capstan. Glints move along the cutting edge and leave short copper streaks.
import { thread, nib } from '../../../spec/src/channel';
import { clockwork, plot } from '../../../spec/src/machinery';
import { hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#ff7428'),

  ...plot('ratchet', period, 1.522, 1, 0),
  ...clockwork('knife', 'shredder', period, 60, (u) => ({ p: [0, -0.624, 0], spin: [0, 360 * u, 0] }), {
    gain: 1.186,
  }),
  ...ring(32, (a, i) => [
    ...nib('glare_' + i, radial(-a, 1.366, -0.501), 0.293, 0.211, fade('#fff8c6', '#ff7327'), {
      phase: 'loop',
      time: (period * i) / 32,
    }),
    ...thread(
      'tail_' + i,
      radial(-a + Math.PI, 1.382, -0.544),
      radial(-a + Math.PI - 0.391, 1.407, -0.517),
      0.063,
      0.218,
      fade('#fff8d5', '#fb7132'),
      { phase: 'loop', time: (period * i) / 32, stretch: 0.093, count: 3, spread: 0.038 },
    ),
  ]),
];
export default defineEffect({
  id: 'zone/crescent_rotor',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
