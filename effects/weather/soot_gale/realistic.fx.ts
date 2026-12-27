// Charred strips tumble over orange smoke as bright flecks escape through the cracks.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...horizon('cloud', 'cloud', [0, -0.446, -0.196], 3.17, period, 1, '#8e4327', 0.839, -5, 0, 1.243),
  ...horizon('heat', 'veil', [0, -0.536, -0.085], 2.939, period, 2, '#cf4517', 0.813, -2, 17, 1.243),
  ...windborne(
    'charcoal',
    'ash',
    period,
    22,
    [-1.28, -0.305, 0.064],
    [1.315, 0.577, 0.039],
    1.893,
    [0.124, 0.373],
    '#44273c',
    '#5f3e38',
    { cycles: 3, mist: 0.218, spread: 1.821, skew: 0.019 },
  ),
  ...windborne(
    'coal',
    'ash',
    period,
    19,
    [0.248, -0.681, 0.172],
    [-0.194, 1.322, 0.045],
    1.431,
    [0.066, 0.219],
    '#ffde76',
    '#ff4021',
    { hot: true, spread: 2.463, cycles: 2 },
  ),
];
export default defineEffect({
  id: 'weather/soot_gale',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
