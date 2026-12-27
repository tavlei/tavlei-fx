// Four red teeth snap across a pair of bowed edges, ending in a concentrated spray of sparks.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.801,
  ink = '#d32e57',
  edge = '#ffba7d';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.138, 0.708, 0], 0.1546, ink, edge),
    ...sweep('trace', 'fang', life, ink, edge, { turn: -4, size: 3.094, offset: [0, 0.341, 0] }),
    ...nick('snap_0', [0.47, 0.489, 0.108], 0.2499, 157, ink, edge),
    ...nick('snap_1', [-0.491, 0.111, 0.108], 0.3773, 11, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/wolf_jaw',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4404,
  phases: phases(['anticipation', 0.1546], ['impact', 0.8034], ['dissipation', 1.4404]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
