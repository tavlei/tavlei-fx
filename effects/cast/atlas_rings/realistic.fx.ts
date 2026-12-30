// A pair of lifted loops pass through a luminous equator.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    42,
    1.185,
    1.142,
    '#ae5215',
    '#ffe190',
    (a, u) => [0.784 * S(2 * a) + 0.252 * S(a), 0.861 * C(a), 0.694 * C(2 * a)],
    'cogs',
  ),
];
export default defineEffect({
  id: 'cast/atlas_rings',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 991,
  duration: 2.313,
  phases: phases(['anticipation', 2.313]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
