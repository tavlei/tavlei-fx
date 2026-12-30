// A pair of unequal shadow wings flare around a descending thread.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    44,
    1.27,
    1.23,
    '#5425c9',
    '#f689ff',
    (a, u) => [
      0.906 * S(a) * (0.641 + 0.401 * Math.sin(3 * a) * S(a)),
      0.874 * S(2 * a) + 0.137 * C(4 * a),
      0.347 * C(a),
    ],
    'moons',
  ),
];
export default defineEffect({
  id: 'cast/dusk_butterfly',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 979,
  duration: 2.398,
  phases: phases(['anticipation', 2.398]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
