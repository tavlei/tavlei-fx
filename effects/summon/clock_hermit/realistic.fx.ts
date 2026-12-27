// A little hermit carries a round brass clock with a fast minute hand.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'clock_hermit',
    1.162,
    'scurry',
    0.08,
    [0.166, 0.972, 0.24],
    (a, u) => [0, 0, -720 * u],
    '#9a481e',
    '#ffc537',
    0.5,
  ),
];
export default defineEffect({
  id: 'summon/clock_hermit',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1032,
  duration: 2.66,
  phases: phases(['anticipation', 0.5], ['release', 2.239], ['dissipation', 2.66]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
