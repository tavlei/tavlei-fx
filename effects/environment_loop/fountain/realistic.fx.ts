// A stone spring feeds two basins. Six small parabolic jets spill over the upper lip and strike the lower bowl on a staggered rhythm.
import { thread } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { echoAt } from '../../../spec/src/wayfinding';
import { fixture, curtain, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, glow, streak, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3.168;
const emitters: Emitter[] = [
  ...foot('base', period, 2.729, -0.936, '#203565'),
  ...fixture('marble_spring', period, 1.073, [0, -0.971, 0], -7, 1.009),
  ...puffs(
    'spout',
    [0, 0.104, 0],
    0.035,
    period,
    0.966,
    [0, 2.119, 0],
    [0.072, 0.132],
    fade('#c9ffff', '#6edbf8'),
    streak(0.069, 2, 1.49),
    { rate: 36, count: 3, speed: [0.06, 0.197], gravity: 4.882, noise: 0.037 },
  ),
  ...ring(6, (a, i) => {
    const start = radial(a, 0.378, -0.018),
      end = radial(a, 0.866, -0.658);
    return [
      ...Array.from({ length: 11 }, (_, j) =>
        thread('pour_' + i + '_' + j, start, end, 0.076, 0.627, fade('#eeffff', '#5be2ff'), {
          phase: 'loop',
          time: (j * period) / 11 + i * 0.036,
          stretch: 0.125,
          spread: 0.043,
          count: 4,
          rise: 0.247,
          intensity: 1.634,
        }),
      ).flat(),
      ...puffs(
        'splash_' + i,
        end,
        0.056,
        period,
        0.416,
        [0, 0.676, 0],
        [0.033, 0.069],
        fade('#f1ffff', '#bdfbff'),
        glow(1.474, 3),
        { rate: 8, gravity: 3.174, count: 5, speed: [0.074, 0.296] },
      ),
      ...echoAt('wave_' + i, end, 0.779, 0.918, fade('#ecffff', '#56bffd'), 'loop', 0.28 + i * 0.43),
    ];
  }),
  ...curtain(
    'halo',
    [0, 0.341, -0.15],
    1.754,
    period,
    pulseTone('#265091', '#6556a2', 0.352, 0.577),
    'scribe_halo',
    { order: -2 },
  ),
];
export default defineEffect({
  id: 'environment_loop/fountain',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.168,
  phases: phases(['loop', 3.168]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
  rigView: 'elevated',
});
