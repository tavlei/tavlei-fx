// A packet splits at the first mirror, skirts a hexagonal cavity and recombines.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fff5ff', '#ef9bf4', '#5c4289'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.39, 0],
      [0.71, 0.46],
      [1.31, 0.46],
      [1.61, 0],
    ],
    circuit,
    0.927,
    { width: 0.044, decay: 0.51, kind: 'halo', steps: 1, surge: 3 },
  ),
  ...relay(
    'return',
    [
      [0.39, 0],
      [0.71, -0.46],
      [1.31, -0.46],
      [1.61, 0],
    ],
    circuit,
    0.832,
    { delay: 0.095, width: 0.038, decay: 0.51, kind: 'halo', surge: 4 },
  ),
  ...contacts(circuit, 0.927, 15, 0.15),
];
export default defineEffect({
  id: 'chain/prism_gate',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 257,
  duration: 1.781,
  phases: phases(['travel', 0.976], ['impact', 1.319], ['dissipation', 1.781]),
  motion: { kind: 'straight' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
});
