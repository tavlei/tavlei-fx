// The return line cuts through a large triangular knot before breaking free.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fff1fc', '#be69ff', '#6b2197'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [1.52, 0.98],
      [1.44, -0.49],
      [0.56, -0.49],
      [0.48, 0.98],
    ],
    circuit,
    1.128,
    { width: 0.055, decay: 0.768, kind: 'halo', steps: 1, surge: 3 },
  ),
  ...contacts(circuit, 1.128, 21, 0.81),
];
export default defineEffect({
  id: 'chain/folded_rune',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 263,
  duration: 1.982,
  phases: phases(['travel', 1.177], ['impact', 1.52], ['dissipation', 1.982]),
  motion: { kind: 'straight' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
