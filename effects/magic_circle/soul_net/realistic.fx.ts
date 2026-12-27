// A net of violet strands tightens around the centre. Blue motes trace the knots and are drawn up into a small suspended stone.
import { thread } from '../../../spec/src/channel';
import { clockwork } from '../../../spec/src/machinery';
import { sealFace, motePath, corona } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, solid, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#6427a4',
  fire = '#dd95ff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('lace', period, ink, fire, { size: 3.311 }),

  ...ring(11, (a, i) =>
    thread('soul_' + i, radial(a, 1.342, -0.78), [0, 0.471, 0], 0.086, 0.923, light, {
      phase: 'loop',
      time: i * 0.324,
      rise: 0.371,
      count: 6,
      spread: 0.053,
      wander: 0.093,
    }),
  ),
  ...clockwork(
    'heart',
    'heartstone',
    period,
    48,
    (_, a) => ({ p: [0, 0.196 + 0.179 * Math.cos(a), 0], spin: [5, 90 * Math.sin(a), 0], size: 0.527 }),
    { smooth: true, tint: solid('#d9adff') },
  ),
  ...corona('light', [0, 0.424, 0.186], period, '#6644fe', '#82d1ff', 0.813),
  ...motePath(
    'perimeter',
    period,
    33,
    (a) => radial(-a, 1.332, -0.648),
    swell('#71d0ff', '#8b5fe7'),
    0.227,
    0.711,
  ),
];
export default defineEffect({
  id: 'magic_circle/soul_net',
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
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
  rigView: 'elevated',
});
