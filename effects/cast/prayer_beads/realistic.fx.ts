// Twelve loops make a shining crown of prayer beads.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    48,
    1.536,
    1.295,
    '#cb6a13',
    '#ffff99',
    (a, u) => [0.784 * C(a) + 0.171 * C(13 * a), 0.784 * S(a) + 0.171 * S(13 * a), 0.116 * C(12 * a)],
    'lotus',
  ),
];
export default defineEffect({
  id: 'cast/prayer_beads',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 973,
  duration: 2.664,
  phases: phases(['anticipation', 2.664]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
