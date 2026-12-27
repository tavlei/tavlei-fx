// White sparks set a crown with a tall centre stone and two outward spires.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#fffddc', '#fcc949', '#9e521e'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.07, 0.85],
      [0.57, 0.42],
      [1, 1.34],
      [1.43, 0.42],
      [1.93, 0.85],
    ],
    circuit,
    1.083,
    { width: 0.049, decay: 0.725, kind: 'point', steps: 1, surge: 8 },
  ),
  ...contacts(circuit, 1.083, 20, 0.7),
];
export default defineEffect({
  id: 'chain/broken_crown',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 262,
  duration: 1.937,
  phases: phases(['travel', 1.132], ['impact', 1.475], ['dissipation', 1.937]),
  motion: { kind: 'straight' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
