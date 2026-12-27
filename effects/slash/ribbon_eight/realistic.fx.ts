// Two intertwined loops cross twice over the grip, tracing a double knot of violet light.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.888,
  ink = '#7738cb',
  edge = '#ffadec';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([0.031, 0.403, 0], 0.1714, ink, edge),
    ...sweep('trace', 'fold', life, ink, edge, { turn: 19, size: 3.577 }),
    ...nick('snap_0', [-1.149, 0.067, 0.108], 0.0968, 69, ink, edge),
    ...nick('snap_1', [0.018, 0.33, 0.108], 0.285, 19, ink, edge),
    ...nick('snap_2', [0.995, 0.521, 0.108], 0.4369, 162, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/ribbon_eight',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.5277,
  phases: phases(['anticipation', 0.1714], ['impact', 0.8907], ['dissipation', 1.5277]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
