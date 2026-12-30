// A near circle rolls across two distant spires in a twisted gateway.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    42,
    1.287,
    1.23,
    '#5911bc',
    '#fd36d2',
    (a, u) => [(0.586 + 0.374 * C(2 * a)) * S(3 * a), 0.929 * S(a), 0.443 * C(3 * a)],
    'pinion',
  ),
];
export default defineEffect({
  id: 'cast/spire_gate',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 982,
  duration: 2.415,
  phases: phases(['anticipation', 2.415]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
