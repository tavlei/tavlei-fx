// A rising sprout curls back on itself in a closed pitcher before jumping to the next plant.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#ffffac', '#aedc3e', '#387636'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.46, -0.33],
      [1.06, 0.04],
      [1.13, 0.67],
      [0.61, 0.98],
      [0.26, 0.68],
      [0.32, 0.25],
      [0.78, 0.21],
      [1.25, 0.6],
      [1.8, 0.93],
      [1.67, 0.45],
    ],
    circuit,
    1.239,
    { width: 0.061, decay: 0.639, kind: 'point', steps: 2, surge: 8 },
  ),
  ...contacts(circuit, 1.239, 20, 0.48),
];
export default defineEffect({
  id: 'chain/pitcher_vine',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 274,
  duration: 2.093,
  phases: phases(['travel', 1.288], ['impact', 1.631], ['dissipation', 2.093]),
  motion: { kind: 'straight' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
