// A rising launch gives way to a head-first dive and an orange landing spray.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['crouch', 'reach', 'flare', 'dive', 'land'], 0.916, '#f53423', '#ffdc78', 'scrape', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/comet_dive',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 125,
  duration: 2.004,
  phases: phases(['anticipation', 0.222], ['travel', 1.138], ['impact', 1.353], ['dissipation', 2.004]),
  motion: { kind: 'arc', height: 0.752 },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
