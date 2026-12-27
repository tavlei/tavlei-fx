// A flat gold draw throws open a hand fan of light over a half circle.
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const life = 0.827,
  ink = '#f28b1a',
  edge = '#ffef99';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.315, -0.228, 0], 0.1596, ink, edge),
    ...sweep('trace', 'dawn', life, ink, edge, { turn: 0, size: 3.476 }),
    ...nick('snap_0', [0, -0.111, 0.108], 0.1786, 69, ink, edge),
    ...nick('snap_1', [0.111, 0.932, 0.108], 0.3531, 126, ink, edge),
    ...foil('sunglow', 'impact', [0.027, 0.486, 0.119], 0.388, 0.151, 0.627, 21, fade(edge, ink), 0.318),
  ]),
];
export default defineEffect({
  id: 'slash/sunrise_edge',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4665,
  phases: phases(['anticipation', 0.1596], ['impact', 0.8295], ['dissipation', 1.4665]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
