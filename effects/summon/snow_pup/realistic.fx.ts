// A soft-eared snow pup bounds into view and cocks its head.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'snow_pup',
    1.312,
    'hop',
    0.426,
    [0, 0.789, 0.192],
    (a, u) => [5 * Math.sin(2 * a), 23 * Math.sin(a), 12 * Math.cos(2 * a)],
    '#3658e1',
    '#8afdef',
    0.5,
  ),
];
export default defineEffect({
  id: 'summon/snow_pup',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1012,
  duration: 2.66,
  phases: phases(['anticipation', 0.5], ['release', 2.239], ['dissipation', 2.66]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
