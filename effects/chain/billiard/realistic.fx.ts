// A ricochet kicks off three banks, crosses behind the shooter and fires across the field.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fffcc4', '#ff8e22', '#9e3b28'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [1.41, 0.88, 0.08],
      [1.04, -0.58, -0.15],
      [-0.19, 0.73, 0.07],
      [0.29, 0.89, 0.13],
    ],
    circuit,
    1.084,
    { width: 0.067, decay: 0.639, kind: 'flare', steps: 1, surge: 6 },
  ),
  ...contacts(circuit, 1.084, 18, 0.48),
];
export default defineEffect({
  id: 'chain/billiard',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 260,
  duration: 1.938,
  phases: phases(['travel', 1.133], ['impact', 1.476], ['dissipation', 1.938]),
  motion: { kind: 'straight' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
