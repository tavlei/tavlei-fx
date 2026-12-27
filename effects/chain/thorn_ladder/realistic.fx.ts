// A climbing venom vine jumps between four thorns and drops to its victim.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fcffae', '#80de36', '#17602c'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.18, 0.55],
      [0.36, 0.21],
      [0.62, 0.99],
      [0.82, 0.42],
      [1.19, 1.15],
      [1.46, 0.32],
      [1.74, 0.74],
    ],
    circuit,
    1.001,
    { width: 0.061, decay: 0.596, kind: 'point', steps: 1, surge: 5 },
  ),
  ...contacts(circuit, 1.001, 17, 0.37),
];
export default defineEffect({
  id: 'chain/thorn_ladder',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 259,
  duration: 1.855,
  phases: phases(['travel', 1.05], ['impact', 1.393], ['dissipation', 1.855]),
  motion: { kind: 'straight' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
