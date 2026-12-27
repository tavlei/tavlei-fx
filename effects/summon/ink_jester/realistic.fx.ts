// A painted jester floats over a three-pointed collar while juggling a tiny sun.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'ink_jester',
    1.122,
    'bob',
    0.414,
    [-0.613, 0.875, 0.044],
    (a, u) => [0, 360 * u, 28 * Math.sin(2 * a)],
    '#8223cd',
    '#fbcbfb',
    0.65,
  ),
];
export default defineEffect({
  id: 'summon/ink_jester',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1025,
  duration: 2.81,
  phases: phases(['anticipation', 0.65], ['release', 2.389], ['dissipation', 2.81]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
