// Six lightning pointers chase one another. A discharge crosses the circle and forks toward its nearest two points.
import { streamers } from '../../../spec/src/voltage';
import { shimmer } from '../../../spec/src/remedies';
import { sealFace, corona } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#313ddb',
  fire = '#66dfff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('bolt', period, ink, fire, { size: 3.407 }),

  ...ring(12, (a, i) => [
    ...streamers(
      'main_' + i,
      'loop',
      radial(a, 1.361, -0.625),
      radial(a + Math.PI, 1.361, -0.585),
      i * 0.25,
      0.256,
      0.211,
      'source',
      i % 4,
    ),
    ...streamers(
      'fork_' + i,
      'loop',
      [0, -0.504, 0],
      radial(a - 0.834, 1.055, -0.653),
      i * 0.25 + 0.039,
      0.247,
      0.184,
      'source',
      i % 4,
    ),
    ...shimmer('flash_' + i, 'loop', radial(a, 1.253, -0.677), 0.092, 8, 0.423, 0.164, light, i * 0.25, 0.779),
  ]),
  ...corona('key', [0, -0.506, 0], period, '#3360ff', '#bbfaff', 0.921),
];
export default defineEffect({
  id: 'magic_circle/thunder_compass',
  style: 'realistic',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 94,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning'),
  emitters,
  rigView: 'elevated',
});
