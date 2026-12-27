// Two linked escapements run inside a toothed ring. At each half turn a spark jumps across the gap and blue light traces the outer case.
import { streamers } from '../../../spec/src/voltage';
import { foot } from '../../../spec/src/habitat';
import { weld } from '../../../spec/src/machinery';
import { sealFace, motePath, corona } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#dc781c',
  fire = '#ffe79a';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('cogs', period, ink, fire, { vertical: true, size: 3.327 }),

  ...ring(2, (_, i) => [
    ...corona('bearing_' + i, [i ? 0.456 : -0.456, 0.217, 0.014], period, '#5e9ffc', '#65fffc', 0.58),
    ...ring(4, (_, j) =>
      streamers(
        'teeth_' + i + '_' + j,
        'loop',
        [i ? 0.461 : -0.461, 0.229, 0],
        [0, 0.224, 0.04],
        0.955 * j + 0.273 * i,
        0.164,
        0.187,
        'source',
        j % 4,
      ),
    ),
  ]),
  ...ring(4, (_, i) => weld('spark_' + i, [0, 0.229, 0.092], i * 0.991, 14)),
  ...motePath(
    'indicator',
    period,
    32,
    (a) => [1.091 * Math.cos(a), 0.235 + 1.091 * Math.sin(a), 0.049],
    swell('#9cf7ff', '#4897ef'),
    0.317,
    0.679,
  ),
  ...foot('base', period, 1.714, -0.917, '#70421d'),
];
export default defineEffect({
  id: 'magic_circle/brass_gears',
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
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
