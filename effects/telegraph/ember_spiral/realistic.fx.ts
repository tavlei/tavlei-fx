// A burning spiral curls in from the perimeter.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('ember_spiral', 3.513, 2.06, '#881b13', '#f94425', '#ffdd71', 23, 'flare'),
];
export default defineEffect({
  id: 'telegraph/ember_spiral',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 3,
  phases: phases(['telegraph', 2.06], ['impact', 2.441], ['dissipation', 3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
