// Four bars intersect, leaving a safe square in the centre.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('blast_grid', 3.513, 1.232, '#881b13', '#f94425', '#ffdd71', 18, 'flare'),
];
export default defineEffect({
  id: 'telegraph/blast_grid',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.172,
  phases: phases(['telegraph', 1.232], ['impact', 1.613], ['dissipation', 2.172]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
