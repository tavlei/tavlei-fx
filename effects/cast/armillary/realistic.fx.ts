// An orbital scriber crosses the meridian three times as it maps a holographic globe.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    48,
    1.387,
    1.302,
    '#026bcf',
    '#66fff9',
    (a, u) => [S(3 * a) * C(a), C(3 * a) * 0.936, S(3 * a) * S(a)],
    'cogs',
  ),
];
export default defineEffect({
  id: 'cast/armillary',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 974,
  duration: 2.515,
  phases: phases(['anticipation', 2.515]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
