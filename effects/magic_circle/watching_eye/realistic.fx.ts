// An almond eye opens on a ring of rotating teeth. An amber glint follows the moving pupil and thin threads gather under the lower lid.
import { thread } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { curtain } from '../../../spec/src/habitat';
import { sealFace, motePath, corona } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#95105a',
  fire = '#ff535c';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('iris', period, ink, fire, { vertical: true, cycles: 2, size: 3.432 }),

  ...motePath(
    'gaze',
    period,
    48,
    (a) => [0.272 * Math.sin(2 * a), 0.234, 0.132],
    light,
    0.252,
    0.184,
    'pit_star',
    0,
  ),
  ...ring(9, (a, i) =>
    thread(
      'tear_' + i,
      [0.467 * Math.sin(a), -0.146, 0.086],
      [0.493 * Math.sin(a), -1.028, 0.102],
      0.079,
      0.718,
      swell('#fc855e', '#980d68'),
      { phase: 'loop', time: i * 0.393, rise: 0.117, count: 3, stretch: 0.149, spread: 0.019 },
    ),
  ),
  ...corona('pupil', [0, 0.229, 0.093], period, '#e24c23', '#ffbc4a', 0.687),
  ...curtain(
    'veil',
    [0, 0.207, -0.284],
    3.412,
    period,
    pulseTone('#32112c', '#442754', 0.439, 0.696),
    'scribe_halo',
    { order: -6 },
  ),
];
export default defineEffect({
  id: 'magic_circle/watching_eye',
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
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
