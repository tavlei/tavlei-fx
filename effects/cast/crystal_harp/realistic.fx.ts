// A curving frame threads six angled harp strings in alternating directions.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    36,
    1.359,
    1.262,
    '#43c3fd',
    '#fdffff',
    (a, u) => [1.981 * u - 0.994, (1 - 0.574 * u) * C(6.5 * a) + 0.149 * S(2 * a), 0.311 * S(6.5 * a)],
    'rime',
  ),
];
export default defineEffect({
  id: 'cast/crystal_harp',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 976,
  duration: 2.487,
  phases: phases(['anticipation', 2.487]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
