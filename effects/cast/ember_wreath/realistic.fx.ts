// A six-pointed hot wreath forms in a tilted plane with a twisted wire inside.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    36,
    1.144,
    1.292,
    '#e81514',
    '#ff8035',
    (a, u) => [
      (0.752 + 0.24 * C(6 * a)) * C(a),
      (0.752 + 0.24 * C(6 * a)) * S(a),
      0.278 * S(a) + 0.284 * S(6 * a),
    ],
    'solstice',
  ),
];
export default defineEffect({
  id: 'cast/ember_wreath',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 978,
  duration: 2.272,
  phases: phases(['anticipation', 2.272]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
