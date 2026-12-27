// A brass skyship rocks on a current of air. An engine glows behind the gondola and narrow wind lines slip past the bow.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, foot, puffs } from '../../../spec/src/habitat';
import { clockwork } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, glow, streak, phases, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...foot('shade', period, 2.646, -0.949, '#262242'),
  ...clockwork(
    'ship',
    'cloud_cutter',
    period,
    48,
    (_, a) => ({
      p: [0.129 * Math.sin(a), 0.161 + 0.143 * Math.cos(a), 0.15 * Math.sin(a)],
      spin: [4 * Math.cos(a), -18 + 11 * Math.sin(a), 4 * Math.sin(a * 2)],
    }),
    { smooth: true, gain: 1.087 },
  ),
  ...puffs(
    'drive',
    [-1.417, 0.128, 0.013],
    0.158,
    period,
    0.479,
    [-0.683, 0.013, 0.112],
    [0.121, 0.384],
    swell('#9dfffd', '#6350fe'),
    glow(1.722, 3),
    { rate: 27, count: 2, speed: [0.08, 0.17] },
  ),
  ...puffs(
    'flow',
    [1.374, 0.699, -0.34],
    0.618,
    period,
    1.025,
    [-2.621, -0.221, 0],
    [0.016, 0.077],
    swell('#7fc4d9', '#b7e9ff', 0.939),
    streak(0.146, -1, 1.486),
    { rate: 18, count: 2, noise: 0.111 },
  ),
  ...curtain(
    'aura',
    [0, 0.417, -0.55],
    2.674,
    period,
    pulseTone('#244680', '#526597', 0.349, 0.733),
    'scribe_halo',
    { order: -3 },
  ),
];
export default defineEffect({
  id: 'environment_loop/airship',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
