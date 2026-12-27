// Two deep green cuts rise like antlers and branch apart. The last stroke shakes a handful of leaves loose.
import { bindPoint } from '../../../spec/src/channel';
import { foil } from '../../../spec/src/rewards';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const life = 0.812,
  ink = '#328752',
  edge = '#d6ff63';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([0, -0.803, 0], 0.1567, ink, edge),
    ...sweep('trace', 'stag', life, ink, edge, { turn: -2, size: 3.201 }),
    ...nick('snap_0', [0.712, 0.208, 0.108], 0.1957, 100, ink, edge),
    ...nick('snap_1', [-0.813, 0.611, 0.108], 0.2818, 52, ink, edge),
    ...foil('pollen', 'impact', [0, 0.61, 0.115], 0.55, 0.174, 0.7, 19, fade(edge, ink), 0.33),
  ]),
];
export default defineEffect({
  id: 'slash/stag_crown',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4514,
  phases: phases(['anticipation', 0.1567], ['impact', 0.8144], ['dissipation', 1.4514]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
