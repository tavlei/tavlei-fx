// A violet relay ties a doubled loop that runs behind the central pin.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#ffe6ff', '#f07bf4', '#7c2979'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.83, 0.34],
      [1.12, 1.07, 0.13],
      [0.66, 1.19, 0.27],
      [0.49, 0.67, 0.17],
      [1.48, -0.27, -0.08],
      [1.2, -0.52, -0.25],
      [0.91, -0.39, -0.2],
      [1.23, 0.34],
    ],
    circuit,
    1.224,
    { width: 0.055, decay: 0.51, kind: 'halo', steps: 2, surge: 6 },
  ),
  ...contacts(circuit, 1.224, 24, 0.15),
];
export default defineEffect({
  id: 'chain/gallows_knot',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 278,
  duration: 2.078,
  phases: phases(['travel', 1.273], ['impact', 1.616], ['dissipation', 2.078]),
  motion: { kind: 'straight' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
