// Nine fine coral tines extend from the same quiet fan of green light.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    45,
    1.27,
    1.394,
    '#49881e',
    '#d7fd3a',
    (a, u) => [
      (0.721 + 0.212 * C(9 * a)) * S((u - 0.5) * 3.282),
      (0.621 + 0.303 * C(9 * a)) * C((u - 0.5) * 3.282) - 0.347,
      0.756 * S(9 * a),
    ],
    'hive',
  ),
];
export default defineEffect({
  id: 'cast/reef_fan',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 990,
  duration: 2.398,
  phases: phases(['anticipation', 2.398]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
