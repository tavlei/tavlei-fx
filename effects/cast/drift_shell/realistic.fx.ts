// A shell opens in a broad logarithmic spiral with a high inner ridge.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    44,
    1.22,
    1.349,
    '#124af2',
    '#7fffff',
    (a, u) => [(0.12 + 0.917 * u) * C(3 * a), (0.12 + 0.917 * u) * S(3 * a), 0.783 * (1 - u)],
    'tide',
  ),
];
export default defineEffect({
  id: 'cast/drift_shell',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 975,
  duration: 2.348,
  phases: phases(['anticipation', 2.348]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
