// A golden lead foot sweeps a low obstacle in one clean bound.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['pass', 'stride', 'hurdle', 'toe', 'drive'], 0.877, '#769fff', '#f5ffff', 'tread', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/echo_hurdle',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 137,
  duration: 2.027,
  phases: phases(['anticipation', 0.284], ['travel', 1.161], ['impact', 1.376], ['dissipation', 2.027]),
  motion: { kind: 'arc', height: 0.409 },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
