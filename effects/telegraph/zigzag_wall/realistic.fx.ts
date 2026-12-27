// Five staggered rectangular columns advance in order.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('zigzag_wall', 3.513, 2.144, '#1b467c', '#39a8f7', '#c4faff', 24, 'shard'),
];
export default defineEffect({
  id: 'telegraph/zigzag_wall',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 3.084,
  phases: phases(['telegraph', 2.144], ['impact', 2.525], ['dissipation', 3.084]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
  rigView: 'elevated',
});
