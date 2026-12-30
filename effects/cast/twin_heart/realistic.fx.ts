// An ember follows the cleft of a heart, leaving light along its two lobes.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    40,
    1.216,
    1.163,
    '#cc0137',
    '#ff9891',
    (a, u) => [S(a) ** 3, (13 * C(a) - 5 * C(2 * a) - 2 * C(3 * a) - C(4 * a)) / 16, 0.311 * S(2 * a)],
    'astral',
  ),
];
export default defineEffect({
  id: 'cast/twin_heart',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 989,
  duration: 2.344,
  phases: phases(['anticipation', 2.344]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
