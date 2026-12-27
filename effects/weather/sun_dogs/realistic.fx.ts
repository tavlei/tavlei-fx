// A true sun and two refracted discs burn across a frosty sky, joined by an ice halo.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 4.4;
const emitters: Emitter[] = [
  ...horizon('rain_bank', 'cloud', [0.013, 0.109, -0.591], 3.516, period, 2, '#1e3860', 0.968, -8, -24, 1.243),
  ...horizon('base', 'cloud', [-0.064, 0.23, -0.465], 3.525, period, 1, '#597598', 0.981, -6, 0, 1.243),
  ...horizon('sun', 'rays', [0, 0.261, -0.223], 1.936, period, 1, '#ffe194', 0.974, -2, 0, 1.243),
  ...horizon('ring', 'corona', [0, 0.261, -0.279], 3.076, period, 1, '#bdd4ec', 0.973, -3, 0, 1.243),
  ...horizon('dog0', 'rays', [-0.916, 0.261, -0.176], 0.843, period, 2, '#ffc589', 0.963, 1, 0, 1.243),
  ...horizon('dog1', 'rays', [0.916, 0.261, -0.176], 0.843, period, 2, '#ffc589', 0.963, 1, 0, 1.243),
  ...windborne(
    'drift',
    'crystal',
    period,
    18,
    [-1.224, -0.056, 0.285],
    [0.962, -0.171, 0.006],
    2.341,
    [0.051, 0.178],
    '#f5faff',
    '#78abf4',
    { spread: 1.573, cycles: 2 },
  ),
  ...horizon('outer_trim', 'corona', [0, 0.261, -0.361], 3.34, period, 1, '#352036', 0.98, -5, 7, 0.935),
];
export default defineEffect({
  id: 'weather/sun_dogs',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4.4,
  phases: phases(['loop', 4.4]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
