// A striped parachute steers a supply crate onto a marked landing zone.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('trip_cargo_drop', period, 3.079),
  ...clockwork(
    'joint',
    'trip_cargo_drop_joint',
    period,
    63,
    (u, a) => ({
      p: [0.351 * Math.sin(a), 0.34 + 0.398 * (1 + Math.cos(a)) - 0.953, 0.176],
      spin: [3 * Math.sin(a), 16 * Math.sin(a), 9 * Math.sin(a)],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.981, 0.174, -0.407], period, 0.338, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/cargo_drop',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 814,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
