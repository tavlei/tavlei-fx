// A gold reflector above the target focuses a thin second ray through a wide trapezoid.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fff9e8', '#ffce49', '#c14a13'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.37, 1.08],
      [1.64, 1.08],
    ],
    circuit,
    0.956,
    { width: 0.062, decay: 0.682, kind: 'flare', steps: 1, surge: 3 },
  ),
  ...relay(
    'return',
    [
      [0.89, 0.4],
      [1.14, 0.4],
    ],
    circuit,
    0.861,
    { delay: 0.095, width: 0.053, decay: 0.682, kind: 'flare', surge: 4 },
  ),
  ...contacts(circuit, 0.956, 21, 0.59),
];
export default defineEffect({
  id: 'chain/sun_mirror',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 275,
  duration: 1.81,
  phases: phases(['travel', 1.005], ['impact', 1.348], ['dissipation', 1.81]),
  motion: { kind: 'straight' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
