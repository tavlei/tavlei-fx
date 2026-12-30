// A mining mole turns the diamond bit on a compact brass drill.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'brass_mole',
    1.316,
    'scurry',
    0.067,
    [0.498, 0.646, 0.326],
    (a, u) => [0, 0, 1080 * u],
    '#d46136',
    '#ffd489',
    0.5,
  ),
];
export default defineEffect({
  id: 'summon/brass_mole',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1022,
  duration: 2.66,
  phases: phases(['anticipation', 0.5], ['release', 2.239], ['dissipation', 2.66]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
