// A woolly lamb nods between a pair of curled copper horns.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'copper_lamb',
    1.122,
    'hop',
    0.293,
    [0, 0.811, 0.243],
    (a, u) => [14 + 16 * Math.sin(2 * a), 14 * Math.cos(a), 0],
    '#9a481e',
    '#ffc537',
    0.55,
  ),
];
export default defineEffect({
  id: 'summon/copper_lamb',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1028,
  duration: 2.71,
  phases: phases(['anticipation', 0.55], ['release', 2.289], ['dissipation', 2.71]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
