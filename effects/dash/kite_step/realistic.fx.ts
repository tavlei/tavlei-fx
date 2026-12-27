// A single powerful step spreads into a high, controlled glide.
import { echoRun } from '../../../spec/src/traces';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...echoRun(['drive', 'stride', 'sail', 'glide', 'glide', 'plant'], 1.061, '#448bb5', '#deffff', 'tread', {
    roll: 0,
    spin: 0,
    lean: 0,
  }),
];
export default defineEffect({
  id: 'dash/kite_step',
  style: 'realistic',
  taxonomy: { role: 'dash', attach: ['unit', 'from_to'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 132,
  duration: 2.211,
  phases: phases(['anticipation', 0.284], ['travel', 1.345], ['impact', 1.56], ['dissipation', 2.211]),
  motion: { kind: 'arc', height: 0.692 },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
