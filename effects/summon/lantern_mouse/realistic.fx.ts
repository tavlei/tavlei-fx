// A round-eared explorer carries a dangling square lantern by its hook.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'lantern_mouse',
    1.321,
    'scurry',
    0.105,
    [-0.377, 0.723, 0.344],
    (a, u) => [0, 13 * Math.cos(3 * a), 29 * Math.sin(3 * a)],
    '#d46136',
    '#ffd489',
    0.45,
  ),
];
export default defineEffect({
  id: 'summon/lantern_mouse',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1011,
  duration: 2.61,
  phases: phases(['anticipation', 0.45], ['release', 2.189], ['dissipation', 2.61]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
