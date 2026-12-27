// A penguin swings a small bell on a ribbon as it bobs on its feet.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'bell_penguin',
    1.267,
    'hop',
    0.223,
    [0, 0.791, 0.39],
    (a, u) => [12 * Math.cos(3 * a), 5 * Math.cos(a), 30 * Math.sin(3 * a)],
    '#3658e1',
    '#8afdef',
    0.6,
  ),
];
export default defineEffect({
  id: 'summon/bell_penguin',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1019,
  duration: 2.76,
  phases: phases(['anticipation', 0.6], ['release', 2.339], ['dissipation', 2.76]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
