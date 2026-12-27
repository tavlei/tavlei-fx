// Embossed coins flash on edge as two showers fall. Bright glints escape at ground level.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...horizon('over', 'cloud', [0, 0.986, -0.32], 2.949, period, 2, '#986538', 0.781, -3, 0, 1.243),
  ...windborne(
    'coins',
    'coins',
    period,
    31,
    [0, 1.239, 0.196],
    [-0.31, -1.483, 0.026],
    1.302,
    [0.174, 0.42],
    '#ffdb58',
    '#bc5b14',
    { cycles: 2, spread: 2.449, gravity: 0.659, spin: [-56, 33] },
  ),
  ...windborne(
    'chimes',
    'star',
    period,
    18,
    [-0.013, -0.867, 0.366],
    [0.061, 0.638, 0.032],
    0.892,
    [0.169, 0.368],
    '#ffcf63',
    '#ffe2ad',
    { hot: true, cycles: 2, spread: 2.66 },
  ),
];
export default defineEffect({
  id: 'weather/coin_rain',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
