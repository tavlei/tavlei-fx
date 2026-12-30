// A broad gold cartwheel leaves a slow pair of inverted echoes.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['ready', 'cart', 'hand', 'cart', 'skid'], 1.034, '#f4ab32', '#ffefb2', 'tread', {
    roll: -360,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/cartwheel',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 123,
  duration: 2.06,
  phases: phases(['anticipation', 0.16], ['travel', 1.194], ['impact', 1.409], ['dissipation', 2.06]),
  motion: { kind: 'arc', height: 0.232 },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
