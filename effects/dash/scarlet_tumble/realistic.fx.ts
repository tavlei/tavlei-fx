// A red diving roll lengthens into a low fast slide.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['rush', 'dive', 'fold', 'tight', 'slide'], 0.811, '#db2138', '#ffd1b3', 'scrape', {
    roll: -360,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/scarlet_tumble',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 136,
  duration: 1.93,
  phases: phases(['anticipation', 0.253], ['travel', 1.064], ['impact', 1.279], ['dissipation', 1.93]),
  motion: { kind: 'arc', height: 0.305 },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
