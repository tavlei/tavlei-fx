// A continuous blue lane fills from its rounded tail toward its head.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('serpent_lane', 3.513, 1.957, '#412d8e', '#7064ff', '#ead9ff', 24, 'spark'),
];
export default defineEffect({
  id: 'telegraph/serpent_lane',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.897,
  phases: phases(['telegraph', 1.957], ['impact', 2.338], ['dissipation', 2.897]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  rigView: 'elevated',
});
