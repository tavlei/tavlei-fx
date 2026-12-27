// Counterphase blades trade places on either side of a single pivot.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#edfff5', '#61ff99', '#136a69'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.19, 0.81],
      [1, 0.14],
      [1.81, -0.52],
    ],
    circuit,
    0.792,
    { width: 0.05, decay: 0.596, kind: 'halo', steps: 1, surge: 7 },
  ),
  ...relay(
    'return',
    [
      [0.19, -0.52],
      [1, 0.14],
      [1.81, 0.81],
    ],
    circuit,
    0.697,
    { delay: 0.095, width: 0.043, decay: 0.596, kind: 'halo', surge: 4 },
  ),
  ...contacts(circuit, 0.792, 19, 0.37),
];
export default defineEffect({
  id: 'chain/crossed_shears',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 273,
  duration: 1.646,
  phases: phases(['travel', 0.841], ['impact', 1.184], ['dissipation', 1.646]),
  motion: { kind: 'straight' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
