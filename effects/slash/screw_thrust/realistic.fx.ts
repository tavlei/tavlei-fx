// Two charged blades corkscrew around a single forward thrust. A white fleck shoots from the join.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const life = 0.737,
  ink = '#374fe1',
  edge = '#9aeaff';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.31, 0.217, 0], 0.1422, ink, edge),
    ...sweep('trace', 'helix', life, ink, edge, { turn: 4, size: 3.623 }),
    ...nick('snap_0', [0.147, 0.271, 0.108], 0.1702, 153, ink, edge),
    ...nick('snap_1', [1.173, 0.413, 0.108], 0.4127, -179, ink, edge),
  ]),
];
export default defineEffect({
  id: 'slash/screw_thrust',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.3762,
  phases: phases(['anticipation', 0.1422], ['impact', 0.7392], ['dissipation', 1.3762]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
});
