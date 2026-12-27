// A square pulse walks a right-angled staircase to a high ground pin.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#dffffc', '#29d7bd', '#206470'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.39, 0],
      [0.39, 0.37],
      [0.85, 0.37],
      [0.85, 0.81],
      [1.44, 0.81],
      [1.44, 0.41],
      [2, 0.41],
    ],
    circuit,
    0.882,
    { width: 0.073, decay: 0.682, kind: 'halo', steps: 1, surge: 7 },
  ),
  ...contacts(circuit, 0.882, 19, 0.59),
];
export default defineEffect({
  id: 'chain/ricochet_stairs',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 261,
  duration: 1.736,
  phases: phases(['travel', 0.931], ['impact', 1.274], ['dissipation', 1.736]),
  motion: { kind: 'straight' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
