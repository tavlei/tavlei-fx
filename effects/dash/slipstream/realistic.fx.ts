// A runner leans into a turquoise slipstream and levels out into a long glide.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['drive', 'lunge', 'glide', 'dive', 'skid'], 0.878, '#1ac8c9', '#f7ffff', 'wake', {
    roll: 0,
    spin: 0,
    lean: 11,
  }),
];
export default defineEffect({
  id: 'dash/slipstream',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 140,
  duration: 1.966,
  phases: phases(['anticipation', 0.222], ['travel', 1.1], ['impact', 1.315], ['dissipation', 1.966]),
  motion: { kind: 'arc', height: 0.236 },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
