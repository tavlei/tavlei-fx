// A swept flame closes at a pointed tip and drops embers into the palm.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    30,
    0.931,
    1.179,
    '#f93c14',
    '#ffc811',
    (a, u) => [0.757 * S(a) * (1 - 0.514 * C(a)) + 0.18 * S(2 * a + 0.7), C(a), 0.374 * S(2 * a)],
    'solstice',
  ),
];
export default defineEffect({
  id: 'cast/votive_flame',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 972,
  duration: 2.059,
  phases: phases(['anticipation', 2.059]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
