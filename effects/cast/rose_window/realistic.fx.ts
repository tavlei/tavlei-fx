// Five overlapping petals converge on a small chapel light.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    45,
    1.512,
    1.306,
    '#da286c',
    '#ffd853',
    (a, u) => [C(5 * a) * C(a), C(5 * a) * S(a), 0.261 * S(5 * a)],
    'iris',
  ),
];
export default defineEffect({
  id: 'cast/rose_window',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 981,
  duration: 2.64,
  phases: phases(['anticipation', 2.64]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
