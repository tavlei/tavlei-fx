// Slack wire cracks around three alternating poles in an expanding zigzag.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#eeffff', '#829afa', '#433aac'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.27, 0.19],
      [0.61, -0.37, 0.1],
      [1.07, 0.55, -0.2],
      [1.61, -0.68, 0.11],
    ],
    circuit,
    0.664,
    { width: 0.055, decay: 0.553, kind: 'flare', steps: 1, surge: 4 },
  ),
  ...contacts(circuit, 0.664, 16, 0.26),
];
export default defineEffect({
  id: 'chain/snapping_wire',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 258,
  duration: 1.518,
  phases: phases(['travel', 0.713], ['impact', 1.056], ['dissipation', 1.518]),
  motion: { kind: 'straight' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
