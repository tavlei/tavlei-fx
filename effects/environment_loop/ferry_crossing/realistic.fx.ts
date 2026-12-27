// A covered ferry glides from one quay to the other, leaving short sparkling wakes between the lamp posts.
import { pulseTone } from '../../../spec/src/conditions';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 4.8;
const emitters: Emitter[] = [
  ...plot('ferry_dock', period, 2.81),
  ...clockwork(
    'boat',
    'river_ferry',
    period,
    72,
    (u, a) => ({
      p: [-0.514 * Math.cos(a), -0.76 + 0.036 * Math.sin(4 * a), 0.171],
      spin: [2 * Math.cos(5 * a), 6 * Math.sin(2 * a), 4 * Math.sin(3 * a)],
    }),
    { smooth: true },
  ),
  ...motePath(
    'wake',
    period,
    44,
    (a) => [-0.53 * Math.cos(a), -0.642, 0.83 + 0.067 * Math.cos(a * 7)],
    fade('#dcffff', '#1db4fb'),
    0.229,
    0.568,
    'sky_sparkle',
    0.168,
  ),
  ...[-1, 1].flatMap((s, i) =>
    lamplight(
      'light_' + i,
      [s * 0.861, -0.174, 0.327],
      period,
      0.633,
      pulseTone('#f98632', '#ffe79a', 0.358, 0.734),
    ),
  ),
];
export default defineEffect({
  id: 'environment_loop/ferry_crossing',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 4.8,
  phases: phases(['loop', 4.8]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
