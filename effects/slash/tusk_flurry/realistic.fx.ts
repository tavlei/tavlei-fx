// Two bronze tusks lift from the ground. A low third stroke drives a spray of sparks sideways.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.711,
  ink = '#df6738',
  edge = '#ffe77a';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-0.642, -0.684, 0], 0.1372, ink, edge),
    ...sweep('trace', 'boar', life, ink, edge, { turn: 2, size: 3.381 }),
    ...nick('snap_0', [0.841, 1.093, 0.108], 0.2247, 131, ink, edge),
    ...nick('snap_1', [-0.848, 0.877, 0.108], 0.2794, 67, ink, edge),
    ...nick('snap_2', [0.531, -0.141, 0.108], 0.4038, 19, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/tusk_flurry',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.3501,
  phases: phases(['anticipation', 0.1372], ['impact', 0.7131], ['dissipation', 1.3501]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
