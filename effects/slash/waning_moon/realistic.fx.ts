// A tall double crescent folds toward its lower tip with a blue-white spark behind each edge.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.849,
  ink = '#6588ff',
  edge = '#f2feff';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-0.764, 1.428, 0], 0.1639, ink, edge),
    ...sweep('trace', 'crescent', life, ink, edge, { turn: -12, size: 3.286 }),
    ...nick('snap_0', [0.85, 0.581, 0.108], 0.1715, -71, ink, edge),
    ...nick('snap_1', [0.071, -0.602, 0.108], 0.3871, 144, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/waning_moon',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4886,
  phases: phases(['anticipation', 0.1639], ['impact', 0.8516], ['dissipation', 1.4886]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
