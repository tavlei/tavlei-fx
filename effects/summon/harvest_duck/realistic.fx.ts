// A duckling carries a nodding head of barley in its beak.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'harvest_duck',
    1.305,
    'bob',
    0.29,
    [0, 0.963, 0.647],
    (a, u) => [8 * Math.sin(a), 14 * Math.cos(a), 11 * Math.sin(3 * a)],
    '#9a481e',
    '#ffc537',
    0.65,
  ),
];
export default defineEffect({
  id: 'summon/harvest_duck',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1015,
  duration: 2.81,
  phases: phases(['anticipation', 0.65], ['release', 2.389], ['dissipation', 2.81]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
