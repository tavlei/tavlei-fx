// A blue manta follows a tide trail, wagging its long barbed tail.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'tidal_ray',
    1.273,
    'drift',
    0.592,
    [0, 0.316, -0.404],
    (a, u) => [-17 + 23 * Math.sin(2 * a), 31 * Math.cos(2 * a), 0],
    '#3658e1',
    '#8afdef',
    0.55,
  ),
];
export default defineEffect({
  id: 'summon/tidal_ray',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1018,
  duration: 2.71,
  phases: phases(['anticipation', 0.55], ['release', 2.289], ['dissipation', 2.71]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
