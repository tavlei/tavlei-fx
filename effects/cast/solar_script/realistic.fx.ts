// A chain of bright interlocked loops forms a line of gold script.
import { traceSpell } from '../../../spec/src/invocations';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const { sin: S, cos: C } = Math;
const emitters: Emitter[] = [
  ...traceSpell(
    48,
    1.236,
    1.457,
    '#de5716',
    '#fff0ad',
    (a, u) => [1.731 * u - 0.863 + 0.147 * S(6 * a), 0.421 * C(6 * a) + 0.16 * S(a), 0.298 * S(6 * a)],
    'solstice',
  ),
];
export default defineEffect({
  id: 'cast/solar_script',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 993,
  duration: 2.364,
  phases: phases(['anticipation', 2.364]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
