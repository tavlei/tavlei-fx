// Three staggered blades break over each other like ocean swell. Foam hangs briefly along the cut.
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const life = 0.745,
  ink = '#0e88d1',
  edge = '#abfff5';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.142, 0.386, 0], 0.1438, ink, edge),
    ...sweep('trace', 'ripple', life, ink, edge, { turn: 4, size: 3.481, offset: [0, 0.341, 0] }),
    ...nick('snap_0', [-0.049, -0.178, 0.108], 0.1602, 38, ink, edge),
    ...nick('snap_1', [1.127, 0.571, 0.108], 0.2913, 129, ink, edge),
    ...foil('spray', 'impact', [0.128, -0.223, 0.026], 0.547, 0.149, 0.649, 26, fade(edge, ink), 0.283),
  ]),
];
export default defineEffect({
  id: 'slash/wave_rake',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.3843,
  phases: phases(['anticipation', 0.1438], ['impact', 0.7473], ['dissipation', 1.3843]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
