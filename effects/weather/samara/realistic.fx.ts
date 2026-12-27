// Green samaras spin along a rising draft, then turn brown and descend on the other side.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...horizon('bush', 'cloud', [0, -0.722, -0.237], 3.24, period, 1, '#395d3d', 0.689, -5, 0, 1.243),
  ...horizon('air', 'fan', [-0.191, 0.103, -0.121], 2.995, period, 2, '#399f78', 0.814, -3, -17, 1.243),
  ...windborne(
    'fresh',
    'mint',
    period,
    17,
    [-0.977, -0.733, 0.091],
    [0.764, 1.236, 0.031],
    1.612,
    [0.143, 0.5],
    '#5a9b3e',
    '#b2e16e',
    { cycles: 3, spread: 0.871, gravity: 0.477, mist: 0.092 },
  ),
  ...windborne(
    'dry',
    'mint',
    period,
    14,
    [0.446, 0.88, 0.238],
    [0.197, -0.727, 0.009],
    2.147,
    [0.179, 0.54],
    '#e8cc67',
    '#914e2a',
    { cycles: 4, spread: 1.369, gravity: 0.201, mist: 0.077 },
  ),
];
export default defineEffect({
  id: 'weather/samara',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
