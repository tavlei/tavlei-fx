// A garland of double vines moves across an inner rosette. Golden dew appears on the outside buds and pulled leaves follow the moving braid.
import { nib } from '../../../spec/src/channel';
import { stage } from '../../../spec/src/summoning';
import { shimmer } from '../../../spec/src/remedies';
import { sealFace, motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#148848',
  fire = '#b9ef34';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('briar', period, ink, fire, { size: 3.474 }),

  ...ring(7, (a, i) => [
    ...stage('thorn_' + i, 'thorn_tip', radial(a, 1.191, -0.826), i * 0.482, 1.214, 0.474, {
      phase: 'loop',
      spin: [0, 36 * i, 0],
      gain: 1.189,
      curve: [
        [0, 0.121],
        [0.289, 1],
        [0.674, 0.883],
        [1, 0.121],
      ],
    }),
    ...nib('bud_' + i, radial(a, 1.181, -0.551), 0.469, 0.973, fade('#fff1a1', '#f18616'), {
      phase: 'loop',
      time: 0.482 * i + 0.286,
    }),
  ]),
  ...motePath(
    'leaf',
    period,
    34,
    (a) => radial(-a, 0.886 + 0.173 * Math.sin(7 * a), -0.543),
    light,
    0.294,
    1.067,
    'leaf_torn',
    0.551,
  ),
  ...shimmer('dew', 'loop', [0, -0.534, 0], 0.611, 23, 1.349, 0.193, swell('#d9ffae', '#58ce47'), 2.341, 0.434),
];
export default defineEffect({
  id: 'magic_circle/thorn_knot',
  style: 'realistic',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 94,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
