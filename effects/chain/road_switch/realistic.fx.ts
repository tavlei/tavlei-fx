// Parallel charges detour through a central switch and fan out on opposite sides.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#feffef', '#79e4ff', '#6432ab'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.18, 0.55],
      [0.52, 0.59],
      [0.79, 0.06],
      [1.18, 0.06],
      [1.42, 0.74],
      [1.83, 0.73],
    ],
    circuit,
    0.916,
    { width: 0.062, decay: 0.596, kind: 'point', steps: 1, surge: 8 },
  ),
  ...relay(
    'return',
    [
      [0.27, -0.38],
      [0.63, -0.36],
      [0.79, 0.06],
      [1.18, 0.06],
      [1.53, -0.58],
      [1.84, -0.42],
    ],
    circuit,
    0.821,
    { delay: 0.095, width: 0.053, decay: 0.596, kind: 'point', surge: 4 },
  ),
  ...contacts(circuit, 0.916, 26, 0.37),
];
export default defineEffect({
  id: 'chain/road_switch',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 280,
  duration: 1.77,
  phases: phases(['travel', 0.965], ['impact', 1.308], ['dissipation', 1.77]),
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
