// Copper and burgundy maple leaves turn over in a warm crosswind.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...windborne(
    'maples',
    'maple',
    period,
    19,
    [-1.303, 0.393, 0.021],
    [1.434, -0.594, 0.068],
    1.81,
    [0.178, 0.519],
    '#ffbf43',
    '#9b241c',
    { spread: 1.893, cycles: 2, mist: 0.128, skew: 0.022 },
  ),
  ...windborne(
    'leaves',
    'maple',
    period,
    13,
    [0, 1.291, -0.156],
    [-0.332, -1.171, 0.104],
    2.031,
    [0.181, 0.441],
    '#ee641a',
    '#a33315',
    { spread: 2.128, mist: 0.226 },
  ),
  ...horizon('haze', 'cloud', [0, -0.574, -0.391], 2.96, period, 2, '#b04721', 0.51, -5, 0, 1.243),
  ...windborne(
    'seeds',
    'mint',
    period,
    8,
    [-1.137, 0.118, 0.462],
    [1.444, -0.424, 0.015],
    1.612,
    [0.192, 0.338],
    '#ffea81',
    '#dcac46',
    { spread: 1.207 },
  ),
];
export default defineEffect({
  id: 'weather/maple_squall',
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
