// A thin brass orbit cuts through a face of turquoise hour marks. Two points of light track different hands and catch the dial at each quarter.
import { nib } from '../../../spec/src/channel';
import { sealFace, motePath, corona } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, ring, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#3457ed',
  fire = '#67fcff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('astral', period, ink, fire, { vertical: true, size: 3.283 }),

  ...motePath(
    'second',
    period,
    36,
    (a) => [1.341 * Math.cos(a), 0.229 + 1.341 * Math.sin(a), 0.119],
    light,
    0.317,
    0.49,
  ),
  ...motePath(
    'hour',
    period,
    28,
    (a) => [0.617 * Math.cos(-a), 0.229 + 0.617 * Math.sin(-a), 0.119],
    fade('#fff2a6', '#ff9421'),
    0.391,
    0.687,
  ),
  ...ring(4, (a, i) =>
    nib(
      'quarter_' + i,
      [1.116 * Math.cos(a), 0.229 + 1.116 * Math.sin(a), 0.149],
      1.052,
      0.652,
      fade('#ffe9a4', '#f87b2b'),
      { phase: 'loop', time: i * 0.75 },
    ),
  ),
  ...corona('hub', [0, 0.223, 0.191], period, '#ffb339', '#fff2b6', 0.639),
];
export default defineEffect({
  id: 'magic_circle/astral_clock',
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
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
