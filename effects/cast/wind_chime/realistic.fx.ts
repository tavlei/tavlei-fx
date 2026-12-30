// Six bowed chimes grow longer towards the middle of the arch.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    43,
    1.312,
    1.198,
    '#8b23cb',
    '#ffaefe',
    (a, u) => [0.961 * C(a), 0.28 + 0.378 * S(a) + 0.346 * S(6 * a), 0.592 * S(a)],
    'lace',
  ),
];
export default defineEffect({
  id: 'cast/wind_chime',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 992,
  duration: 2.44,
  phases: phases(['anticipation', 2.44]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
