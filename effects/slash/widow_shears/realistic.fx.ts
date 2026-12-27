// Four fine scissor cuts close over one point with crimson sparks on opposite edges.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.731,
  ink = '#ca1c46',
  edge = '#ffc294';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.21, 1.15, 0], 0.1411, ink, edge),
    ...sweep('trace', 'widow', life, ink, edge, { turn: 7, size: 3.219 }),
    ...nick('snap_0', [-0.196, 0.283, 0.108], 0.1491, 22, ink, edge),
    ...nick('snap_1', [0.57, -0.55, 0.108], 0.3121, 155, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/widow_shears',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.3702,
  phases: phases(['anticipation', 0.1411], ['impact', 0.7332], ['dissipation', 1.3702]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
