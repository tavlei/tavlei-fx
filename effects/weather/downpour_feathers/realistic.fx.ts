// Two feather banks fall in opposite drifts. Slow broad shafts catch the low light.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.8;
const emitters: Emitter[] = [
  ...horizon('blue', 'fan', [-0.414, 0.318, -0.276], 2.483, period, 1, '#6378be', 0.917, -4, 19, 1.243),
  ...horizon('back', 'cloud', [-0.102, 0.838, -0.413], 2.74, period, 1, '#5690b8', 0.686, -5, 0, 1.243),
  ...windborne(
    'down',
    'plume',
    period,
    17,
    [0.041, 1.277, 0.132],
    [0.379, -0.916, 0.075],
    2.25,
    [0.249, 0.507],
    '#e6faf7',
    '#7796cb',
    { spread: 2.027, cycles: 2, mist: 0.093 },
  ),
  ...windborne(
    'feathers',
    'plume',
    period,
    10,
    [0.187, 1.398, 0.173],
    [-0.467, -1.229, 0.087],
    1.907,
    [0.449, 0.806],
    '#92b1ec',
    '#e6eefe',
    { mist: 0.176, spread: 1.897, spin: [-41, 58], skew: 0.04 },
  ),
];
export default defineEffect({
  id: 'weather/downpour_feathers',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.8,
  phases: phases(['loop', 3.8]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
