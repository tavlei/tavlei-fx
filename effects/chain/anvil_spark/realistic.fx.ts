// Hot pins trace the horn and foot of an anvil before the final strike.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fff5bf', '#ff6b18', '#9b2616'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.41, -0.44],
      [1.55, -0.44],
      [1.21, -0.03],
      [1.34, 0.41],
      [1.73, 0.46],
      [2.25, 0.87],
      [-0.13, 0.87],
      [0.66, 0.36],
      [0.75, 0.08],
    ],
    circuit,
    0.986,
    { width: 0.073, decay: 0.51, kind: 'flare', steps: 1, surge: 5 },
  ),
  ...contacts(circuit, 0.986, 17, 0.15),
];
export default defineEffect({
  id: 'chain/anvil_spark',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 271,
  duration: 1.84,
  phases: phases(['travel', 1.035], ['impact', 1.378], ['dissipation', 1.84]),
  motion: { kind: 'straight' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
