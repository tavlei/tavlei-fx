// A deep receiver dish tracks a distant satellite above a two-storey laboratory.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.7;
const emitters: Emitter[] = [
  ...plot('post_orbital_radar', period, 3.079),
  ...clockwork(
    'joint',
    'post_orbital_radar_joint',
    period,
    54,
    (u, a) => ({ p: [0.317, 1.68 - 0.953, -0.155], spin: [43, 360 * u, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.245, 0.071, 0.337], period, 0.501, pulseTone('#76ffff', '#2498ff', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/orbital_radar',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 613,
  duration: 2.7,
  phases: phases(['loop', 2.7]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
