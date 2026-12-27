// A small banner flies over a walled sanctuary and its hillside stairs.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('peak_cliff_monastery', period, 3.079),
  ...clockwork(
    'joint',
    'peak_cliff_monastery_joint',
    period,
    60,
    (u, a) => ({ p: [0, 2.058 - 0.953, -0.158], spin: [0, 36 * Math.sin(a), -6 * Math.sin(2 * a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.46, 0.119, 0.312], period, 0.239, pulseTone('#fffbb6', '#ff8c29', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/cliff_monastery',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 1577,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
