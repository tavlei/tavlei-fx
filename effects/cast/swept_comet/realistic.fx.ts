// A long loop climbs through a tight turn before coiling into a small slingshot.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    35,
    0.973,
    1.301,
    '#ee2300',
    '#ffbd17',
    (a, u) => [(0.781 - 0.214 * S(a)) * C(a), 0.986 * S(a), 0.752 * S(2 * a + 0.82)],
    'bolt',
  ),
];
export default defineEffect({
  id: 'cast/swept_comet',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 983,
  duration: 2.101,
  phases: phases(['anticipation', 2.101]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
