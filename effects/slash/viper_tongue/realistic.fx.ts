// A green blade uncoils in a long wave. A second point splits off and spits droplets at the crest.
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const life = 0.831,
  ink = '#43922a',
  edge = '#d6ff56';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.371, -0.311, 0], 0.1604, ink, edge),
    ...sweep('trace', 'viper', life, ink, edge, { turn: 8, size: 3.516 }),
    ...nick('snap_0', [0.623, 0.42, 0.108], 0.2194, 49, ink, edge),
    ...nick('snap_1', [1.041, 0.814, 0.108], 0.3424, 143, ink, edge),
    ...foil('venom', 'impact', [0.727, 0.597, 0.041], 0.21, 0.176, 0.627, 24, fade(edge, ink), 0.316),
  ]),
];
export default defineEffect({
  id: 'slash/viper_tongue',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4705,
  phases: phases(['anticipation', 0.1604], ['impact', 0.8335], ['dissipation', 1.4705]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
