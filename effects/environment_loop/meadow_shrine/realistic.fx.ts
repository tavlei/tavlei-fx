// A vermilion entrance and curved roof shelter a ceremonial drum and its swinging striker.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.45;
const emitters: Emitter[] = [
  ...plot('wonder_meadow_shrine', period, 3.079),
  ...clockwork(
    'joint',
    'wonder_meadow_shrine_joint',
    period,
    69,
    (u, a) => ({ p: [0, 1.766 - 0.953, 0.664], spin: [8 + 15 * Math.cos(a), 0, 8 * Math.sin(a)] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [0, -0.192, 0.251], period, 0.48, pulseTone('#ffe28d', '#ed1612', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/meadow_shrine',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 412,
  duration: 3.45,
  phases: phases(['loop', 3.45]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
