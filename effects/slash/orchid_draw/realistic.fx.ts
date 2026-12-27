// Five narrow loops unfold one at a time from a small violet star. The petals close around a pink flash.
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const life = 0.966,
  ink = '#9631c7',
  edge = '#ff9ccb';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([0, 0.241, 0], 0.1864, ink, edge),
    ...sweep('trace', 'orchid', life, ink, edge, { turn: 3, size: 3.37 }),
    ...nick('snap_0', [0, 0.313, 0.108], 0.342, 77, ink, edge),
    ...nick('snap_1', [0.391, -0.306, 0.108], 0.4453, 156, ink, edge),
    ...foil('bud', 'impact', [0, 0.25, 0.144], 0.262, 0.237, 0.59, 24, fade(edge, ink), 0.457),
  ]),
];
export default defineEffect({
  id: 'slash/orchid_draw',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.6059,
  phases: phases(['anticipation', 0.1864], ['impact', 0.9689], ['dissipation', 1.6059]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
