// A rainbow breaks across retreating clouds. A few late drops still run down in front.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...horizon('skyline', 'cloud', [0.084, 0.03, -0.337], 3.159, period, 1, '#576b95', 0.917, -5, 0, 1.243),
  ...horizon('wet', 'bows', [0, 0.27, -0.152], 3.031, period, 1, '#ee7347', 0.937, -3, 0, 1.243),
  ...horizon('green', 'bows', [0, 0.209, -0.14], 2.984, period, 1, '#97ed7f', 0.786, -2, 0, 1.243),
  ...horizon('blue', 'bows', [0, 0.137, -0.113], 2.856, period, 1, '#638cef', 0.772, 0, 0, 1.243),
  ...windborne(
    'drops',
    'pearl',
    period,
    18,
    [0, 1.181, 0.348],
    [0.163, -1.867, 0.021],
    1.086,
    [0.086, 0.186],
    '#bce5ff',
    '#5986e3',
    { spread: 2.88 },
  ),
  ...horizon('bank', 'cloud', [-0.491, -0.395, 0.137], 1.743, period, 2, '#bcd5ff', 0.82, 1, 0, 1.243),
];
export default defineEffect({
  id: 'weather/after_rain',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
