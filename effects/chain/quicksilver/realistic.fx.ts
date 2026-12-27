// A metallic blue pulse crosses above and below a displaced surface.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#d3ffff', '#38b5ff', '#124e81'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.23, 0.58, -0.15],
      [0.54, 0.74, -0.23],
      [0.74, 0.54, -0.09],
      [1, 0.05],
      [1.21, -0.39, 0.27],
      [1.52, -0.52, 0.31],
      [1.73, -0.36, 0.16],
    ],
    circuit,
    1.113,
    { width: 0.067, decay: 0.768, kind: 'halo', steps: 1, surge: 4 },
  ),
  ...contacts(circuit, 1.113, 16, 0.81),
];
export default defineEffect({
  id: 'chain/quicksilver',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 270,
  duration: 1.967,
  phases: phases(['travel', 1.162], ['impact', 1.505], ['dissipation', 1.967]),
  motion: { kind: 'straight' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
