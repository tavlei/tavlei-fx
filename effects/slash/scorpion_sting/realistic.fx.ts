// A coiled point drops through a pair of claws, leaving a scattering of bright green venom.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, paint, phases, part, at, colors } from '../../../spec/src/layers';
const life = 0.901,
  ink = '#249757',
  edge = '#baff64';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([0.807, 1.127, 0], 0.1739, ink, edge),
    ...sweep('trace', 'scorpion', life, ink, edge, { turn: -7, size: 3.162 }),
    ...nick('snap_0', [0.667, -0.192, 0.108], 0.3262, 134, ink, edge),
    ...nick('snap_1', [-0.429, -0.715, 0.108], 0.4901, 68, ink, edge),
    ...at(
      [-0.33, -0.379, 0],
      part({
        id: 'toxin',
        phase: 'impact',
        lifetime: 0.549,
        speed: [0.298, 1.361],
        velocity: [0, 0.933, 0],
        gravity: 3.13,
        size: [0.075, 0.174],
        count: 19,
        color: fade(edge, ink),
        render: paint(sprite('poison_bubble'), 2, 1.437),
      }),
      0.493,
    ),
  ]),
];
export default defineEffect({
  id: 'slash/scorpion_sting',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.5407,
  phases: phases(['anticipation', 0.1739], ['impact', 0.9037], ['dissipation', 1.5407]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
