// Opposed coils of ivy cross as they climb, drawing sap towards the caster.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    42,
    1.066,
    1.269,
    '#096c2c',
    '#7dff3b',
    (a, u) => [0.482 * S(4 * a) * (1 + 0.41 * C(a)), 1.963 * u - 0.984, 0.436 * C(4 * a)],
    'briar',
  ),
];
export default defineEffect({
  id: 'cast/ivy_braid',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 980,
  duration: 2.194,
  phases: phases(['anticipation', 2.194]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
