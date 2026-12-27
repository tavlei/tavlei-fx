// Balconies step up a striped minaret. A bright crescent turns at its tip.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('wonder_garden_minaret', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_garden_minaret_joint',
    period,
    66,
    (u, a) => ({ p: [0.629, 2.649 - 0.953, 0.23], spin: [0, 360 * u, 6] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0.629, 1.715, 0.33], period, 0.46, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/garden_minaret',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 405,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
