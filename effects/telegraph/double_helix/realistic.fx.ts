// Two intertwined paths cross three times through a long field.
import { crossfire } from '../../../spec/src/crossfire';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...crossfire('double_helix', 3.513, 2.132, '#233c27', '#48a843', '#d4ff6e', 19, 'haze'),
];
export default defineEffect({
  id: 'telegraph/double_helix',
  style: 'realistic',
  taxonomy: { role: 'telegraph', attach: ['area'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 104,
  duration: 3.072,
  phases: phases(['telegraph', 2.132], ['impact', 2.513], ['dissipation', 3.072]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
  rigView: 'elevated',
});
