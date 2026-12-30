// A cracked bell swings beneath two arcs of diminishing echoes.
import { passage } from '../../../spec/src/passages';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...passage('last_chime', ['#ffefb2', '#d49338', '#773550'], 1.316, 7, 0.279, 1.51, 0),
];
export default defineEffect({
  id: 'death/last_chime',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 613,
  duration: 1.685,
  phases: phases(['impact', 0.471], ['linger', 1.316], ['dissipation', 1.685]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
