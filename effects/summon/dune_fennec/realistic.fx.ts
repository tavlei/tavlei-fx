// A sand fox makes one high leap and flicks a long black-tipped tail.
import { familiar } from '../../../spec/src/familiars';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...familiar(
    'dune_fennec',
    1.195,
    'pounce',
    0.506,
    [-0.119, 0.469, -0.31],
    (a, u) => [42 + 21 * Math.sin(a), -33 + 32 * Math.cos(a), 0],
    '#fb5d19',
    '#ffdb53',
    0.5,
  ),
];
export default defineEffect({
  id: 'summon/dune_fennec',
  style: 'realistic',
  taxonomy: { role: 'summon', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1027,
  duration: 2.66,
  phases: phases(['anticipation', 0.5], ['release', 2.239], ['dissipation', 2.66]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
