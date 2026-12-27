// Four rapid cuts form an eight-point compass with a flare running along each axis in turn.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.871,
  ink = '#b843ba',
  edge = '#ffb2f6';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([0.071, 0.394, 0], 0.1681, ink, edge),
    ...sweep('trace', 'eight', life, ink, edge, { turn: -18, size: 3.225, offset: [0, 0.341, 0] }),
    ...nick('snap_0', [0.014, 0.231, 0.108], 0.1036, 31, ink, edge),
    ...nick('snap_1', [-0.116, 0.341, 0.108], 0.209, 74, ink, edge),
    ...nick('snap_2', [0.03, 0.212, 0.108], 0.331, 158, ink, edge),
    ...nick('snap_3', [0.011, 0.326, 0.108], 0.4285, -62, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/compass_cut',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.5106,
  phases: phases(['anticipation', 0.1681], ['impact', 0.8736], ['dissipation', 1.5106]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
