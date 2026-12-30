// A hovering wax spirit protects a swaying lemon-yellow flame in a dark cup.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'candle_wisp',
    1.28,
    'drift',
    0.253,
    [0, 0.99, 0],
    (a, u) => [16 * Math.sin(2 * a), 5 * Math.cos(a), 17 * Math.cos(3 * a)],
    '#8223cd',
    '#fbcbfb',
    0.55,
  ),
];
export default defineEffect({
  id: 'summon/candle_wisp',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1033,
  duration: 2.71,
  phases: phases(['anticipation', 0.55], ['release', 2.289], ['dissipation', 2.71]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
