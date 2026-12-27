// Blue fins dive into a needle point. A scattering of wet stars catches the descending slash.
import { bindPoint } from '../../../spec/src/channel';
import { sweep, nick, hilt } from '../../../spec/src/fencing';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, fade, paint, phases, part, at, colors } from '../../../spec/src/layers';
const life = 0.779,
  ink = '#1467bf',
  edge = '#72fcfa';
const emitters: Emitter[] = [
  ...bindPoint('source', [
    ...hilt([-1.183, 0.529, 0], 0.1503, ink, edge),
    ...sweep('trace', 'manta', life, ink, edge, { turn: 0, size: 3.39, offset: [0, 0.341, 0] }),
    ...nick('snap_0', [0, -0.741, 0.108], 0.437, 71, ink, edge),
    ...at(
      [0, -0.503, 0.015],
      part({
        id: 'drops',
        phase: 'impact',
        size: [0.041, 0.124],
        count: 28,
        shape: sphere(0.094),
        speed: [0.54, 1.411],
        velocity: [0.08, 1.391, 0.03],
        lifetime: [0.25, 0.711],
        gravity: 3.441,
        color: fade(edge, ink),
        render: paint(sprite('zone_bubble'), 2, 1.53),
      }),
      0.393,
    ),
  ]),
];
export default defineEffect({
  id: 'slash/manta_dive',
  style: 'realistic',
  taxonomy: {
    role: 'slash',
    attach: ['caster', 'weapon'],
    lifecycle: 'one_shot',
    intensity: 'damage',
    perf: 'pc',
  },
  seed: 99,
  duration: 1.4183,
  phases: phases(['anticipation', 0.1503], ['impact', 0.7813], ['dissipation', 1.4183]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
