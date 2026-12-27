// A single cold fracture opens ten side cuts in a staggered row, shedding tiny chips on contact.
import { fracture } from '../../../spec/src/debris';
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const life = 0.695,
  ink = '#3486ff',
  edge = '#dcffff';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.192, -0.639, 0], 0.1341, ink, edge),
    ...sweep('trace', 'rift', life, ink, edge, { turn: -4, size: 3.412 }),
    ...nick('snap_0', [0.198, 0.271, 0.108], 0.1612, 132, ink, edge),
    ...nick('snap_1', [0.814, 0.777, 0.108], 0.2544, 45, ink, edge),
    fracture('ice', 33, 1.567, 1.41, [0.047, 0.164], fade(edge, ink), 'facet_chips', {
      time: 0.311,
      life: [0.137, 0.576],
      gravity: 4.5,
    }),
  ]),
];
export default defineEffect({
  id: 'slash/broken_spine',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.334,
  phases: phases(['anticipation', 0.1341], ['impact', 0.697], ['dissipation', 1.334]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
