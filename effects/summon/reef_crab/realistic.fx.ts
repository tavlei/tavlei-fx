// A pearl crab scuttles out with one oversized pincer opening and closing.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'reef_crab',
    1.204,
    'scurry',
    0.086,
    [-0.574, 0.671, 0.218],
    (a, u) => [10 * Math.cos(a), 0, 25 * Math.sin(4 * a)],
    '#fb5d19',
    '#ffdb53',
    0.5,
  ),
];
export default defineEffect({
  id: 'summon/reef_crab',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1017,
  duration: 2.66,
  phases: phases(['anticipation', 0.5], ['release', 2.239], ['dissipation', 2.66]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
