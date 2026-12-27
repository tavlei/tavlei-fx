// A hovering octopus unfurls a curved brush under its spotted mantle.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'ink_octopus',
    1.078,
    'drift',
    0.229,
    [0.356, 0.555, 0.137],
    (a, u) => [0, 18 * Math.cos(2 * a), 22 * Math.sin(2 * a)],
    '#6229cc',
    '#f48efb',
    0.6,
  ),
];
export default defineEffect({
  id: 'summon/ink_octopus',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1034,
  duration: 2.76,
  phases: phases(['anticipation', 0.6], ['release', 2.339], ['dissipation', 2.76]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
