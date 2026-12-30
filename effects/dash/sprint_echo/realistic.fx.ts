// A trailing line of mint afterimages follows a runner at full extension.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['ready', 'stride', 'pass', 'toe', 'drive', 'stride'], 0.65, '#55dfbd', '#ddfff8', 'tread', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/sprint_echo',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 118,
  duration: 1.676,
  phases: phases(['anticipation', 0.16], ['travel', 0.81], ['impact', 1.025], ['dissipation', 1.676]),
  motion: { kind: 'arc', height: 0.071 },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
