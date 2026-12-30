// A messenger sprout rides a spinning walnut wheel with a green hood and canvas sack.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'nut_courier',
    1.256,
    'scurry',
    0.041,
    [0, 0.327, 0],
    (a, u) => [0, 0, -720 * u],
    '#238639',
    '#e2fa57',
    0.45,
  ),
];
export default defineEffect({
  id: 'summon/nut_courier',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1021,
  duration: 2.61,
  phases: phases(['anticipation', 0.45], ['release', 2.189], ['dissipation', 2.61]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
