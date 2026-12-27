// Daybreak cuts through dark clouds, leaving cones of gold and drifting pollen.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...horizon('top', 'cloud', [0.042, 0.811, -0.164], 3.243, period, 2, '#384676', 0.825, -4, 0, 1.243),
  ...horizon('ray', 'fan', [0, 0.138, -0.074], 3.284, period, 1, '#ffd675', 0.993, 0, -14, 1.652),
  ...horizon('far', 'fan', [-0.499, 0.263, -0.391], 2.712, period, 1, '#c8783b', 0.974, -2, -26, 1.243),
  ...horizon('low', 'cloud', [0.128, -0.745, -0.495], 2.971, period, 1, '#766157', 0.817, -5, 0, 1.243),
  ...windborne(
    'dust',
    'star',
    period,
    25,
    [-0.031, -0.805, 0.118],
    [0.239, 0.725, 0.057],
    2.338,
    [0.067, 0.285],
    '#a8754d',
    '#fff1b2',
    { spread: 2.034, cycles: 2 },
  ),
];
export default defineEffect({
  id: 'weather/morning_beams',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
