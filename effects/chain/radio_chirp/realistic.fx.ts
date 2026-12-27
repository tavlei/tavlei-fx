// Low frequencies bunch into a sharp chirp after they cross the centre.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#f1feff', '#7aa4ff', '#503390'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.39, 0.74, 0.16],
      [0.88, -0.55, -0.13],
      [1.22, 0.66, 0.09],
      [1.44, -0.38, -0.08],
      [1.64, 0.47],
      [1.77, -0.19],
      [1.89, 0.26],
    ],
    circuit,
    1.068,
    { width: 0.049, decay: 0.768, kind: 'halo', steps: 1, surge: 5 },
  ),
  ...contacts(circuit, 1.068, 23, 0.81),
];
export default defineEffect({
  id: 'chain/radio_chirp',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 277,
  duration: 1.922,
  phases: phases(['travel', 1.117], ['impact', 1.46], ['dissipation', 1.922]),
  motion: { kind: 'straight' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
