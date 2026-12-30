// A seal balances a two-tone ball on its whiskered nose.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'bubble_seal',
    1.216,
    'bob',
    0.247,
    [0, 1.445, 0.422],
    (a, u) => [0, 3 * Math.sin(a), 360 * u],
    '#9a481e',
    '#ffc537',
    0.65,
  ),
];
export default defineEffect({
  id: 'summon/bubble_seal',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1020,
  duration: 2.81,
  phases: phases(['anticipation', 0.65], ['release', 2.389], ['dissipation', 2.81]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
