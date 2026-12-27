// The charge dives between two pairs of high, pointed wings.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fff2ff', '#c174f5', '#702283'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.03, 0.81],
      [0.24, 1.08],
      [0.65, 0.52],
      [0.87, 0.81],
      [1, -0.37],
      [1.13, 0.81],
      [1.35, 0.52],
      [1.76, 1.08],
      [1.97, 0.81],
    ],
    circuit,
    1.178,
    { width: 0.049, decay: 0.553, kind: 'point', steps: 2, surge: 6 },
  ),
  ...contacts(circuit, 1.178, 18, 0.26),
];
export default defineEffect({
  id: 'chain/night_bat',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 272,
  duration: 2.032,
  phases: phases(['travel', 1.227], ['impact', 1.57], ['dissipation', 2.032]),
  motion: { kind: 'straight' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
