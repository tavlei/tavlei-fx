// A crystal nave opens its front iris in a slow pendulum swing.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.15;
const emitters: Emitter[] = [
  ...plot('peak_opal_chapel', period, 3.079),
  ...clockwork(
    'joint',
    'peak_opal_chapel_joint',
    period,
    63,
    (u, a) => ({ p: [0, 1.267 - 0.953, 0.587], spin: [0, 0, 42 * Math.sin(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 0.308, 0.656], period, 0.392, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/opal_chapel',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1566,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
