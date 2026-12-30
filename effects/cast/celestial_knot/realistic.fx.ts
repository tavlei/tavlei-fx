// A woven trefoil closes around a seed of magic before it flares.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    42,
    1.22,
    1.364,
    '#8e31fd',
    '#e1a4ff',
    (a, u) => [(0.73 + 0.27 * C(3 * a)) * S(2 * a), (0.73 + 0.27 * C(3 * a)) * C(2 * a), 0.492 * S(3 * a)],
    'braid',
  ),
];
export default defineEffect({
  id: 'cast/celestial_knot',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 971,
  duration: 2.348,
  phases: phases(['anticipation', 2.348]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
