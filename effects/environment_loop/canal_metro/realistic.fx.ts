// An elevated monorail crosses a canal with a line of lights reflected in the water.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('trip_canal_metro', period, 3.079),
  ...clockwork(
    'joint',
    'trip_canal_metro_joint',
    period,
    54,
    (u, a) => ({ p: [0.831 * Math.sin(a), 1.223 - 0.953, 0.167], spin: [0, 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.22, 1.061, -0.297], period, 0.457, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/canal_metro',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 799,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
