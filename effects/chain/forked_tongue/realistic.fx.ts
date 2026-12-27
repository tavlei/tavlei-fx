// A split acid tongue follows two unequal paths into the same target.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fffbd3', '#d0ed39', '#568728'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.36, 0.35],
      [0.77, 0.28],
      [1.12, -0.12],
      [1.56, 0.18],
      [1.59, 0.83],
    ],
    circuit,
    0.928,
    { width: 0.056, decay: 0.553, kind: 'flare', steps: 1, surge: 7 },
  ),
  ...relay(
    'return',
    [
      [0.36, 0.35],
      [0.77, 0.28],
      [1.12, -0.12],
      [1.57, -0.57],
      [1.82, -0.45],
    ],
    circuit,
    0.833,
    { delay: 0.095, width: 0.048, decay: 0.553, kind: 'flare', surge: 4 },
  ),
  ...contacts(circuit, 0.928, 25, 0.26),
];
export default defineEffect({
  id: 'chain/forked_tongue',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 279,
  duration: 1.782,
  phases: phases(['travel', 0.977], ['impact', 1.32], ['dissipation', 1.782]),
  motion: { kind: 'straight' },
  defaultElement: 'acid',
  elements: colors('acid'),
  emitters,
});
