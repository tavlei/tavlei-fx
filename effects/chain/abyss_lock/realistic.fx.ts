// A descending chain wraps the central void in two interlocking diamonds.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#ddfaff', '#8571ff', '#392879'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.48, -0.53, 0.1],
      [1, 0.26],
      [1.54, -0.53, -0.1],
    ],
    circuit,
    1.126,
    { width: 0.068, decay: 0.596, kind: 'halo', steps: 1, surge: 6 },
  ),
  ...relay(
    'return',
    [
      [0.46, 0.63, -0.18],
      [1, -0.2],
      [1.5, 0.62, 0.12],
    ],
    circuit,
    1.031,
    { delay: 0.095, width: 0.059, decay: 0.596, kind: 'halo', surge: 4 },
  ),
  ...contacts(circuit, 1.126, 24, 0.37),
];
export default defineEffect({
  id: 'chain/abyss_lock',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 266,
  duration: 1.98,
  phases: phases(['travel', 1.175], ['impact', 1.518], ['dissipation', 1.98]),
  motion: { kind: 'straight' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
