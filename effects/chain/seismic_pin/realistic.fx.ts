// One deep contact follows a pair of hard shocks and sends amber filings upward.
import { relay, contacts } from '../../../spec/src/relays';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const circuit = ['#ffe6ae', '#d58643', '#72371b'] as const;
const emitters: Emitter[] = [
  ...relay(
    'wire',
    [
      [0.31, 0],
      [0.43, 0.23],
      [0.57, -0.21],
      [0.83, 0.82],
      [1.03, -0.62],
      [1.2, 0.29],
      [1.36, -0.14],
      [1.56, 0],
    ],
    circuit,
    0.85,
    { width: 0.049, decay: 0.639, kind: 'flare', steps: 1, surge: 7 },
  ),
  ...contacts(circuit, 0.85, 25, 0.48),
];
export default defineEffect({
  id: 'chain/seismic_pin',
  style: 'realistic',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 267,
  duration: 1.704,
  phases: phases(['travel', 0.899], ['impact', 1.242], ['dissipation', 1.704]),
  motion: { kind: 'straight' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
