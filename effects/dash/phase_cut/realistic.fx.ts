// A scissoring arm slices a cold white trail in two.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['guard', 'low', 'lunge', 'swipe', 'skid'], 0.641, '#14cab3', '#deffef', 'scrape', {
    roll: 0,
    spin: 0,
    lean: 17,
  }),
];
export default defineEffect({
  id: 'dash/phase_cut',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 130,
  duration: 1.729,
  phases: phases(['anticipation', 0.222], ['travel', 0.863], ['impact', 1.078], ['dissipation', 1.729]),
  motion: { kind: 'arc', height: 0.071 },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
