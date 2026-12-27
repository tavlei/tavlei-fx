// A glass elevator rises inside a cutaway tower along a cliff face lined with red roofs.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.0;
const emitters: Emitter[] = [
  ...plot('wonder_ribbon_lift', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_ribbon_lift_joint',
    period,
    60,
    (u, a) => ({ p: [0, 0.931 - 0.673 * Math.cos(a) - 0.953, 0.469], spin: [0, 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, 1.325, 0.913], period, 0.422, pulseTone('#ffbe43', '#ff6525', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/ribbon_lift',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 421,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
