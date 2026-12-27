// One large warning disc ignites before four smaller impact sites.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('meteor_marks', 3.513, 2.272, '#881b13', '#f94425', '#ffdd71', 25, 'flare'),
];
export default defineEffect({
  id: 'telegraph/meteor_marks',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 3.212,
  phases: phases(['telegraph', 2.272], ['impact', 2.653], ['dissipation', 3.212]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
});
