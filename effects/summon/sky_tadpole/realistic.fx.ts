// A tadpole flies under a seed pod rotor with three spinning leaves.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'sky_tadpole',
    1.119,
    'drift',
    0.667,
    [0, 1.144, 0],
    (a, u) => [0, 1080 * u, 0],
    '#056bca',
    '#6cfbd1',
    0.6,
  ),
];
export default defineEffect({
  id: 'summon/sky_tadpole',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1024,
  duration: 2.76,
  phases: phases(['anticipation', 0.6], ['release', 2.339], ['dissipation', 2.76]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
