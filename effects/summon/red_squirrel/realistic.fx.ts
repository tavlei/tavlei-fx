// A squirrel lifts a striped brush behind a polished acorn.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'red_squirrel',
    1.211,
    'hop',
    0.346,
    [0.177, 0.386, -0.184],
    (a, u) => [0, 7 * Math.sin(a), 22 * Math.sin(2 * a) - 21],
    '#fb5d19',
    '#ffdb53',
    0.55,
  ),
];
export default defineEffect({
  id: 'summon/red_squirrel',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1013,
  duration: 2.71,
  phases: phases(['anticipation', 0.55], ['release', 2.289], ['dissipation', 2.71]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
