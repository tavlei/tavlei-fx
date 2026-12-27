// Dandelion parachutes lift above a dark seedbed, each suspended on its own fine tether.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...horizon('vine', 'cloud', [-0.083, -0.479, -0.445], 2.748, period, 2, '#26452e', 0.963, -7, 8, 1.243),
  ...horizon('soil', 'cloud', [-0.043, -0.714, -0.254], 2.827, period, 2, '#558c37', 0.51, -4, 0, 1.243),
  ...horizon('bed', 'fan', [-0.148, -0.059, -0.352], 2.915, period, 1, '#95bb61', 0.747, -3, 169, 1.243),
  ...windborne(
    'rise',
    'umbrella',
    period,
    21,
    [0, -0.73, 0.132],
    [0.34, 0.824, 0.053],
    2.404,
    [0.235, 0.556],
    '#819043',
    '#f9e6ac',
    { spread: 2.271, cycles: 2, spin: [-31, 26], mist: 0.117 },
  ),
  ...windborne(
    'cross',
    'umbrella',
    period,
    9,
    [-1.317, 0.079, 0.171],
    [0.951, 0.381, 0.036],
    2.731,
    [0.17, 0.381],
    '#c9f795',
    '#83c677',
    { spread: 1.512, skew: 0.026, cycles: 3 },
  ),
];
export default defineEffect({
  id: 'weather/seed_drift',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
