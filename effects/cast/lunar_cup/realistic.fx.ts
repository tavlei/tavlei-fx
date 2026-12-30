// A low blue crescent cups a rising wave of moonlight.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    34,
    1.147,
    1.322,
    '#2466ef',
    '#b0fdfd',
    (a, u) => [0.927 * C(a), 0.571 * C(2 * a) + 0.287 * S(a), 0.587 * S(a)],
    'moons',
  ),
];
export default defineEffect({
  id: 'cast/lunar_cup',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 988,
  duration: 2.275,
  phases: phases(['anticipation', 2.275]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
