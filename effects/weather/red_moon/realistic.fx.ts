// Pale embers travel across a blood-red crescent. A low cloud catches its light.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...horizon('haze', 'cloud', [-0.115, 0.368, -0.391], 2.937, period, 1, '#803943', 0.721, -5, 0, 1.243),
  ...horizon('moon', 'moon', [0.014, 0.307, -0.215], 2.464, period, 1, '#f35e50', 1, -3, 18, 1.243),
  ...horizon('edge', 'moon', [0.036, 0.389, -0.131], 2.365, period, 1, '#c12628', 0.875, -2, 18, 1.243),
  ...horizon('fog', 'cloud', [-0.113, -0.38, 0.131], 2.998, period, 2, '#602b47', 0.864, 1, 0, 1.243),
  ...windborne(
    'embers',
    'star',
    period,
    19,
    [-1.266, -0.46, 0.238],
    [0.974, 0.457, 0.011],
    2.617,
    [0.137, 0.431],
    '#ff9e5d',
    '#ffcda5',
    { spread: 1.781, cycles: 3, skew: 0.013 },
  ),
];
export default defineEffect({
  id: 'weather/red_moon',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
