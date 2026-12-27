// A throat pulse grows into a wave and folds back into a single note.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    48,
    1.21,
    1.304,
    '#df3f95',
    '#fff7db',
    (a, u) => [1.912 * u - 0.956, 0.934 * S(6 * a) * S(0.5 * a), 0.494 * C(6 * a)],
    'lace',
  ),
];
export default defineEffect({
  id: 'cast/wolf_howl',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 977,
  duration: 2.338,
  phases: phases(['anticipation', 2.338]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
