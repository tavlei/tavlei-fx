// A hot charge scrambles over a ledge and drops in three broken steps.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fff2c8', '#fe4f10', '#af1f12'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.25, 0.54],
      [0.48, 0.44],
      [0.62, 1.21],
      [1, 1.21],
      [1.09, 0.57],
      [1.41, 0.57],
      [1.49, -0.09],
      [1.72, -0.09],
      [1.86, -0.46],
    ],
    circuit,
    1.097,
    { width: 0.073, decay: 0.725, kind: 'point', steps: 2, surge: 4 },
  ),
  ...contacts(circuit, 1.097, 22, 0.7),
];
export default defineEffect({
  id: 'chain/slag_fall',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 276,
  duration: 1.951,
  phases: phases(['travel', 1.146], ['impact', 1.489], ['dissipation', 1.951]),
  motion: { kind: 'straight' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
