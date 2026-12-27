// Paper kites pass among bright cloud banks with long tails twisting in a crosswind.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 4.4;
const emitters: Emitter[] = [
  ...horizon('wind', 'cloud', [0.066, 0.379, -0.477], 3.107, period, 1, '#7eacce', 0.811, -6, 0, 1.243),
  ...horizon('warm', 'cloud', [-0.384, -0.232, -0.268], 2.315, period, 1, '#91bdca', 0.823, -4, 0, 1.243),
  ...windborne(
    'copper',
    'kite',
    period,
    7,
    [-1.247, -0.197, 0.223],
    [0.816, 0.391, -0.039],
    3.138,
    [0.386, 0.77],
    '#ff8040',
    '#f33c33',
    { spread: 1.133, cycles: 3, skew: 0.025, mist: 0.124, spin: [-18, 16] },
  ),
  ...windborne(
    'white',
    'kite',
    period,
    6,
    [-1.298, 0.311, 0.061],
    [0.974, 0.087, -0.043],
    2.64,
    [0.214, 0.514],
    '#ffeb7f',
    '#3286d7',
    { cycles: 2, mist: 0.084, spread: 1.232 },
  ),
];
export default defineEffect({
  id: 'weather/kite_day',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4.4,
  phases: phases(['loop', 4.4]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
