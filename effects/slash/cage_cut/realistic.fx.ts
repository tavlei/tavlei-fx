// A fast rake crosses a slower one. The six edges make a brief glowing cage with a spark at each corner.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.813,
  ink = '#2275db',
  edge = '#6efcfa';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-0.941, 0.946, 0], 0.1569, ink, edge),
    ...sweep('trace', 'lattice', life, ink, edge, { turn: -9, size: 3.251 }),
    ...nick('snap_0', [-0.694, 1.071, 0.108], 0.1813, 311, ink, edge),
    ...nick('snap_1', [0.556, 0.812, 0.108], 0.2935, 126, ink, edge),
    ...nick('snap_2', [-0.837, -0.216, 0.108], 0.3431, 19, ink, edge),
    ...nick('snap_3', [0.727, -0.346, 0.108], 0.4219, 113, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/cage_cut',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4524,
  phases: phases(['anticipation', 0.1569], ['impact', 0.8154], ['dissipation', 1.4524]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
