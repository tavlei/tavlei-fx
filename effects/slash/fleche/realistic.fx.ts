// A thin thrust glances off steel, splitting into four orange deflections and short metal sparks.
import { spray } from '../../../spec/src/debris';
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, at, colors } from '../../../spec/src/layers';
const life = 0.636,
  ink = '#e57834',
  edge = '#ffe6ab';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.341, -0.037, 0], 0.1227, ink, edge),
    ...sweep('trace', 'rapier', life, ink, edge, { turn: 13, size: 3.582 }),
    ...nick('snap_0', [0.477, 0.407, 0.108], 0.1278, 142, ink, edge),
    ...nick('snap_1', [0.513, 0.377, 0.108], 0.2226, -129, ink, edge),
    ...at(
      [0.556, 0.463, 0.123],
      spray('skew', [-1.23, 0.674, 0.113], 1.334, 24, fade(edge, ink), [0.186, 0.562], [0.019, 0.051]),
      0.236,
    ),
  ]),
];
export default defineEffect({
  id: 'slash/fleche',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.2749,
  phases: phases(['anticipation', 0.1227], ['impact', 0.6379], ['dissipation', 1.2749]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
