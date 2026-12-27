// A tiny house and its fir trees float on an island of dark rock. Crystal spurs glimmer beneath it while a thin trail escapes from the chimney.
import { shimmer } from '../../../spec/src/remedies';
import { pulseTone } from '../../../spec/src/conditions';
import { foot } from '../../../spec/src/habitat';
import { clockwork, flue, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...foot('shade', period, 2.393, -0.953, '#252047'),
  ...clockwork(
    'isle',
    'cliff_isle',
    period,
    40,
    (_, a) => ({
      p: [0, 0.051 + 0.097 * Math.sin(a), 0],
      spin: [1, -14 + 9 * Math.sin(a), 3 * Math.cos(a)],
      size: 0.864,
    }),
    { smooth: true },
  ),
  ...flue('smoke', [0.155, 1.448, -0.114], period, 0.476, 0.294),
  ...lamplight('rocks', [0, -0.39, 0.087], period, 2.332, pulseTone('#4826df', '#13ccfc', 0.318, 0.641), 0),
  ...ring(10, (a, i) =>
    shimmer(
      'rain_' + i,
      'loop',
      radial(a, 0.549, -0.341),
      0.087,
      14,
      0.937,
      0.158,
      swell('#86fbff', '#6b47ff'),
      i * 0.4,
      -0.631,
      'sky_sparkle',
    ),
  ),
  ...lamplight('glass', [-0.178, 0.641, 0.569], period, 0.62, pulseTone('#ff8541', '#ffd874', 0.23, 0.61)),
];
export default defineEffect({
  id: 'environment_loop/floating_cottage',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
