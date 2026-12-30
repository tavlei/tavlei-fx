// A half-turn pike straightens into a silver backward somersault.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['reach', 'pike', 'pike', 'hand', 'skid'], 1.034, '#69d2ff', '#f3ffff', 'wake', {
    roll: 360,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/inverted_pike',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 138,
  duration: 2.06,
  phases: phases(['anticipation', 0.16], ['travel', 1.194], ['impact', 1.409], ['dissipation', 2.06]),
  motion: { kind: 'arc', height: 0.73 },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
