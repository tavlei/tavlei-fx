// Cold diffraction stars fall in slanting lanes past the dark edge of the moon.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.4;
const emitters: Emitter[] = [
  ...horizon('moon', 'moon', [0.533, 0.412, -0.371], 1.673, period, 1, '#e2c474', 0.967, -3, 0, 1.243),
  ...horizon('bank', 'cloud', [0.116, 0.014, -0.305], 2.964, period, 1, '#433578', 0.828, -2, 0, 1.243),
  ...windborne(
    'dust',
    'star',
    period,
    29,
    [0, 1.416, 0.143],
    [-0.438, -1.406, 0.041],
    1.696,
    [0.187, 0.531],
    '#ffed82',
    '#d6935b',
    { spread: 2.422, cycles: 2, spin: [-8, 6] },
  ),
  ...windborne(
    'fine',
    'star',
    period,
    16,
    [0, 1.297, 0.148],
    [0.196, -1.731, 0.021],
    1.213,
    [0.153, 0.441],
    '#fbf3cb',
    '#889efa',
    { spread: 2.819, hot: true },
  ),
];
export default defineEffect({
  id: 'weather/starlight_rain',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.4,
  phases: phases(['loop', 3.4]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
