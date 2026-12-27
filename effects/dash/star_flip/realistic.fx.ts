// A backwards tuck opens into a rising star, then lands on one knee.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['guard', 'fold', 'tight', 'flare', 'kneel'], 1.107, '#fbc643', '#fff4bd', 'tread', {
    roll: 360,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/star_flip',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 128,
  duration: 2.133,
  phases: phases(['anticipation', 0.16], ['travel', 1.267], ['impact', 1.482], ['dissipation', 2.133]),
  motion: { kind: 'arc', height: 0.805 },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
