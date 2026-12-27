// A bright upward thrust with four trailing strokes spreads out into a bird wing.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.796,
  ink = '#567ace',
  edge = '#dafff1';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-0.953, -0.542, 0], 0.1536, ink, edge),
    ...sweep('trace', 'crane', life, ink, edge, { turn: -6, size: 3.356 }),
    ...nick('snap_0', [0.013, 0.251, 0.108], 0.1942, 131, ink, edge),
    ...nick('snap_1', [0.974, 1.171, 0.108], 0.4219, 97, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/crane_feather',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4354,
  phases: phases(['anticipation', 0.1536], ['impact', 0.7984], ['dissipation', 1.4354]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
