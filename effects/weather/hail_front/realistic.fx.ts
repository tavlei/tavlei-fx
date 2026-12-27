// Hailstones fall from a heavy cloud, bouncing as reflected flecks over the ground.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 2.8;
const emitters: Emitter[] = [
  ...horizon('cloud', 'cloud', [0, 1.027, -0.192], 3.067, period, 2, '#607399', 0.873, -3, 0, 1.243),
  ...horizon('silver', 'cloud', [-0.569, 0.839, 0.054], 1.965, period, 1, '#a6cbe4', 0.773, 0, 0, 1.243),
  ...windborne(
    'hail',
    'crystal',
    period,
    33,
    [0.104, 0.913, 0.148],
    [-0.394, -1.643, 0.042],
    0.931,
    [0.083, 0.209],
    '#f0ffff',
    '#6198d4',
    { gravity: 1.411, cycles: 2, spread: 2.394 },
  ),
  ...windborne(
    'rebound',
    'crystal',
    period,
    24,
    [-0.152, -0.932, 0.285],
    [0.19, 0.835, 0.062],
    0.522,
    [0.055, 0.125],
    '#70a2c9',
    '#a3edff',
    { gravity: 3.001, spread: 2.359 },
  ),
];
export default defineEffect({
  id: 'weather/hail_front',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 2.8,
  phases: phases(['loop', 2.8]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
