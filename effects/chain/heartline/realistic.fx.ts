// Two branches follow opposite lobes of a heart and fire through the tip.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fff0da', '#ff3749', '#a81737'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [1, -0.62],
      [0.28, 0.16],
      [0.29, 0.65],
      [0.62, 0.9],
      [1, 0.59],
    ],
    circuit,
    1.077,
    { width: 0.05, decay: 0.682, kind: 'point', steps: 1, surge: 8 },
  ),
  ...relay(
    'return',
    [
      [1, 0.59],
      [1.38, 0.9],
      [1.71, 0.65],
      [1.72, 0.16],
      [1, -0.62],
    ],
    circuit,
    0.982,
    { delay: 0.095, width: 0.043, decay: 0.682, kind: 'point', surge: 4 },
  ),
  ...contacts(circuit, 1.077, 26, 0.59),
];
export default defineEffect({
  id: 'chain/heartline',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 268,
  duration: 1.931,
  phases: phases(['travel', 1.126], ['impact', 1.469], ['dissipation', 1.931]),
  motion: { kind: 'straight' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
