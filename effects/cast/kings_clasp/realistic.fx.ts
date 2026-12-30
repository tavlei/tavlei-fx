// A sharp eight-point crystal clasp cinches around a pearl of light.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    24,
    0.99,
    1.265,
    '#4048ec',
    '#9cffff',
    (a, u) => [(0.72 + 0.32 * C(8 * a)) * C(a), (0.72 + 0.32 * C(8 * a)) * S(a), 0.248 * S(8 * a)],
    'prism',
  ),
];
export default defineEffect({
  id: 'cast/kings_clasp',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 985,
  duration: 2.118,
  phases: phases(['anticipation', 2.118]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
});
