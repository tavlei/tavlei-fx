// A pale bow bends with the first contact and snaps tight along its chord.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#eefeff', '#78dae5', '#307f9a'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.08, 0.45, -0.2],
      [0.51, 0.94, -0.24],
      [1, 1.09],
      [1.49, 0.94, 0.23],
      [1.92, 0.45, 0.22],
    ],
    circuit,
    0.773,
    { width: 0.056, decay: 0.725, kind: 'flare', steps: 1, surge: 3 },
  ),
  ...relay('return', [[1, 0]], circuit, 0.678, {
    delay: 0.095,
    width: 0.048,
    decay: 0.725,
    kind: 'flare',
    surge: 4,
  }),
  ...contacts(circuit, 0.773, 15, 0.7),
];
export default defineEffect({
  id: 'chain/bowstring',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 269,
  duration: 1.627,
  phases: phases(['travel', 0.822], ['impact', 1.165], ['dissipation', 1.627]),
  motion: { kind: 'straight' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
