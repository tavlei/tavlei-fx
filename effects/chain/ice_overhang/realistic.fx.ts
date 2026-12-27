// The current rises along a frozen lip, forming smaller hanging teeth in succession.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#f3ffff', '#62d7ff', '#2754b6'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.09, 0.79],
      [0.35, 0.87],
      [0.54, 0.07],
      [0.69, 0.86],
      [0.99, 0.93],
      [1.19, 0.34],
      [1.34, 0.94],
      [1.59, 0.91],
      [1.7, 0.52],
      [1.8, 0.91],
    ],
    circuit,
    0.97,
    { width: 0.067, decay: 0.553, kind: 'point', steps: 1, surge: 5 },
  ),
  ...contacts(circuit, 0.97, 23, 0.26),
];
export default defineEffect({
  id: 'chain/ice_overhang',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 265,
  duration: 1.824,
  phases: phases(['travel', 1.019], ['impact', 1.362], ['dissipation', 1.824]),
  motion: { kind: 'straight' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
