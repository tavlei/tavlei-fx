// A blue crystal ball rises free of the brass cup of a fortune teller.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('peak_cloud_seer', period, 3.079),
  ...clockwork(
    'joint',
    'peak_cloud_seer_joint',
    period,
    69,
    (u, a) => ({
      p: [0.471, 1.859 - 0.269 * Math.cos(a) - 0.953, 0.128],
      spin: [6 * Math.sin(a), 17 * Math.cos(a), 180 * u],
    }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.469, 0.305, 0.248], period, 0.519, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/cloud_seer',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1562,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
