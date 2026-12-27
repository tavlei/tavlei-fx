// Seven barbs curl in from the edge of a hooking slash, flashing as the point crosses the centre.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.868,
  ink = '#5d8721',
  edge = '#ecff54';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.073, 0.006, 0], 0.1675, ink, edge),
    ...sweep('trace', 'thorn', life, ink, edge, { turn: 28, size: 3.286, offset: [0, 0.341, 0] }),
    ...nick('snap_0', [0.921, 0.392, 0.108], 0.322, 125, ink, edge),
    ...nick('snap_1', [0.026, 0.648, 0.108], 0.447, -103, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/thorned_hook',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.5076,
  phases: phases(['anticipation', 0.1675], ['impact', 0.8706], ['dissipation', 1.5076]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
