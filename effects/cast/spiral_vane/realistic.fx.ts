// A curving four-blade vane winds around its hub as the air thickens.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    44,
    1.035,
    1.24,
    '#14ac8f',
    '#f6ffb5',
    (a, u) => [0.522 * C(a) + 0.471 * S(3 * a), 0.522 * S(a) + 0.471 * C(3 * a), 0.411 * C(4 * a)],
    'pinion',
  ),
];
export default defineEffect({
  id: 'cast/spiral_vane',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 984,
  duration: 2.163,
  phases: phases(['anticipation', 2.163]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
