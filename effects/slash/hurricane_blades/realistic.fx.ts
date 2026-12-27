// A pair of opposing hooks coils into a tight eye. The last glint hangs at the centre of the cyclone.
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const life = 0.988,
  ink = '#30a779',
  edge = '#c5ffff';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([1.221, 0.615, 0], 0.1907, ink, edge),
    ...sweep('trace', 'hurricane', life, ink, edge, { turn: 0, size: 3.587 }),
    ...nick('snap_0', [0.579, 0.725, 0.108], 0.1759, -61, ink, edge),
    ...nick('snap_1', [-0.373, -0.327, 0.108], 0.2668, 124, ink, edge),
    ...nick('snap_2', [0, 0.278, 0.108], 0.5187, 82, ink, edge),
    ...foil('mist', 'impact', [0, 0.267, 0.115], 0.407, 0.122, 0.721, 21, fade(edge, ink), 0.364),
  ]),
];
export default defineEffect({
  id: 'slash/hurricane_blades',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.628,
  phases: phases(['anticipation', 0.1907], ['impact', 0.991], ['dissipation', 1.628]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
