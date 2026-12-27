// A stage ferret tips a purple top hat with a gold ribbon.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'hat_ferret',
    1.154,
    'rise',
    0.288,
    [0, 1.208, 0.018],
    (a, u) => [-26 * Math.sin(a), 17 * Math.sin(a), 19 * Math.cos(a)],
    '#8223cd',
    '#fbcbfb',
    0.6,
  ),
];
export default defineEffect({
  id: 'summon/hat_ferret',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1014,
  duration: 2.76,
  phases: phases(['anticipation', 0.6], ['release', 2.339], ['dissipation', 2.76]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
