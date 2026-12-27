// Two frequencies share the stem, separate, and meet again on the far pin.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#ffeacb', '#fe8a5e', '#b63357'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.54, 0],
      [0.79, 0.55],
      [1.85, 0.55],
    ],
    circuit,
    0.978,
    { width: 0.056, decay: 0.51, kind: 'flare', steps: 1, surge: 4 },
  ),
  ...relay(
    'return',
    [
      [0.54, 0],
      [0.79, -0.38],
      [1.85, -0.38],
    ],
    circuit,
    0.883,
    { delay: 0.095, width: 0.048, decay: 0.51, kind: 'flare', surge: 4 },
  ),
  ...contacts(circuit, 0.978, 22, 0.15),
];
export default defineEffect({
  id: 'chain/tuning_fork',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 264,
  duration: 1.832,
  phases: phases(['travel', 1.027], ['impact', 1.37], ['dissipation', 1.832]),
  motion: { kind: 'straight' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
