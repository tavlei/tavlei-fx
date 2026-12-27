// Two nested diamond outlines grow darker toward the points.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('nested_diamonds', 3.513, 1.618, '#462887', '#764ce7', '#e1aeff', 20, 'shard'),
];
export default defineEffect({
  id: 'telegraph/nested_diamonds',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 2.558,
  phases: phases(['telegraph', 1.618], ['impact', 1.999], ['dissipation', 2.558]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
  rigView: 'elevated',
});
