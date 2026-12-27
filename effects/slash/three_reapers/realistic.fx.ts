// Three purple reapers sweep past each other in a rotating pinwheel, trailing points of cold light.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.836,
  ink = '#683add',
  edge = '#ffc8fc';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([1.166, 0.275, 0], 0.1613, ink, edge),
    ...sweep('trace', 'triskelion', life, ink, edge, { turn: -9, size: 3.136, offset: [0, 0.341, 0] }),
    ...nick('snap_0', [0.63, 0.799, 0.108], 0.1889, 202, ink, edge),
    ...nick('snap_1', [-0.653, 0.427, 0.108], 0.326, -63, ink, edge),
    ...nick('snap_2', [0.214, -0.374, 0.108], 0.4188, 51, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/three_reapers',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4755,
  phases: phases(['anticipation', 0.1613], ['impact', 0.8385], ['dissipation', 1.4755]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
