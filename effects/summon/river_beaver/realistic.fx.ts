// A river builder balancing a log swings its broad flat tail.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'river_beaver',
    1.27,
    'scurry',
    0.072,
    [0.154, 0.241, -0.317],
    (a, u) => [18 * Math.sin(2 * a), 27 * Math.cos(2 * a) - 42, 0],
    '#9a481e',
    '#ffc537',
    0.45,
  ),
];
export default defineEffect({
  id: 'summon/river_beaver',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1026,
  duration: 2.61,
  phases: phases(['anticipation', 0.45], ['release', 2.189], ['dissipation', 2.61]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
