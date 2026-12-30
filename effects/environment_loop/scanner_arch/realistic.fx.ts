// A glowing crossbar scans a shipping container from top to bottom.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.3;
const emitters: Emitter[] = [
  ...plot('post_scanner_arch', period, 3.079),
  ...clockwork(
    'joint',
    'post_scanner_arch_joint',
    period,
    66,
    (u, a) => ({ p: [0, 1.081 + 0.699 * Math.sin(a) - 0.953, 0.378], spin: [0, 0, 0] }),
    { smooth: true, gain: 1.134 },
  ),
  ...lamplight('spark', [-0.82, 0.623, -0.014], period, 0.373, pulseTone('#7fffdc', '#19d7d8', 0.213, 0.66)),
];
export default defineEffect({
  id: 'environment_loop/scanner_arch',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 635,
  duration: 3.3,
  phases: phases(['loop', 3.3]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
