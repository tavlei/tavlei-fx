// Eight angular corners fold across the image of a smaller cube.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    24,
    1.105,
    1.231,
    '#0357e6',
    '#47ffce',
    (a, u) => [(0.863 + 0.191 * C(4 * a)) * C(a), (0.863 + 0.191 * C(4 * a)) * S(a), 0.666 * S(4 * a)],
    'prism',
  ),
];
export default defineEffect({
  id: 'cast/tesseract',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 994,
  duration: 2.233,
  phases: phases(['anticipation', 2.233]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
