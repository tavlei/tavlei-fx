// A rounded pond spirit blows bubbles under a folded lotus umbrella.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'lotus_carp',
    1.344,
    'drift',
    0.412,
    [0, 1.002, 0.041],
    (a, u) => [9 * Math.sin(a), 180 * u, 0],
    '#056bca',
    '#6cfbd1',
    0.45,
  ),
];
export default defineEffect({
  id: 'summon/lotus_carp',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1016,
  duration: 2.61,
  phases: phases(['anticipation', 0.45], ['release', 2.189], ['dissipation', 2.61]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
