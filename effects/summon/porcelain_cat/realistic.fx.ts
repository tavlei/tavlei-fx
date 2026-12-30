// A little porcelain cat waves one raised paw beside a silver collar.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'porcelain_cat',
    1.264,
    'rise',
    0.133,
    [0.358, 0.594, 0.191],
    (a, u) => [29 * Math.sin(3 * a), 0, -13 + 17 * Math.cos(3 * a)],
    '#3658e1',
    '#8afdef',
    0.55,
  ),
];
export default defineEffect({
  id: 'summon/porcelain_cat',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1023,
  duration: 2.71,
  phases: phases(['anticipation', 0.55], ['release', 2.289], ['dissipation', 2.71]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
