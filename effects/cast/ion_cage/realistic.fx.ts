// Three banks of crossed rays charge the centre of an ion cage.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    36,
    1.109,
    1.285,
    '#0467f9',
    '#d6f6ff',
    (a, u) => [0.893 * C(3 * a), 0.879 * S(4 * a + 0.78), 0.635 * S(a)],
    'bolt',
  ),
];
export default defineEffect({
  id: 'cast/ion_cage',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 986,
  duration: 2.237,
  phases: phases(['anticipation', 2.237]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
