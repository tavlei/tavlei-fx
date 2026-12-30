// A luminous lotus bowl gathers a constellation of tiny floating seeds.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    41,
    1.103,
    1.294,
    '#087749',
    '#ffeeed',
    (a, u) => [0.853 * C(a), -0.25 + 0.503 * S(a) + 0.376 * S(7 * a), 0.492 * S(a)],
    'lotus',
  ),
];
export default defineEffect({
  id: 'cast/lotus_lantern',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 987,
  duration: 2.231,
  phases: phases(['anticipation', 2.231]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
