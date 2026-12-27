// An enamel peacock presents a sweeping fan with seven jewel-tipped feathers.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'fan_peacock',
    1.099,
    'rise',
    0.123,
    [0, 0.49, -0.242],
    (a, u) => [-8 + 9 * Math.sin(a), 14 * Math.cos(2 * a), 11 * Math.sin(a)],
    '#056bca',
    '#6cfbd1',
    0.6,
  ),
];
export default defineEffect({
  id: 'summon/fan_peacock',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1029,
  duration: 2.76,
  phases: phases(['anticipation', 0.6], ['release', 2.339], ['dissipation', 2.76]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
