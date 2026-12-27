// Closing fields leave a safe diagonal route.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...crossfire('safe_lane', 3.513, 1.69, '#7b3a16', '#ef9333', '#fff3b3', 24, 'flare')];
export default defineEffect({
  id: 'telegraph/safe_lane',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.63,
  phases: phases(['telegraph', 1.69], ['impact', 2.071], ['dissipation', 2.63]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
  rigView: 'elevated',
});
