// A thin lunar cut-out leaves an off-centre crescent.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('lunar_crescent', 3.513, 2.18, '#1b467c', '#39a8f7', '#c4faff', 17, 'shard'),
];
export default defineEffect({
  id: 'telegraph/lunar_crescent',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 3.12,
  phases: phases(['telegraph', 2.18], ['impact', 2.561], ['dissipation', 3.12]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
