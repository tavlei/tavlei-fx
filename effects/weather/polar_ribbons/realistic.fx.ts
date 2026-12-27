// Two folded green curtains move above a ragged blue cloud shelf.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 4.8;
const emitters: Emitter[] = [
  ...horizon('cold', 'veil', [-0.174, 0.221, -0.465], 3.248, period, 1, '#1069be', 0.981, -5, -8, 1.243),
  ...horizon('front', 'veil', [0.073, -0.04, -0.106], 3.115, period, 2, '#2fefa1', 0.841, -2, 11, 1.243),
  ...horizon('lower', 'cloud', [0, -0.404, 0.151], 2.865, period, 1, '#243664', 0.867, 1, 0, 1.243),
  ...windborne(
    'lights',
    'star',
    period,
    18,
    [0.046, -0.703, 0.246],
    [0.046, 0.613, 0],
    2.645,
    [0.089, 0.251],
    '#53b7a5',
    '#eefcfe',
    { cycles: 2, hot: true, spread: 2.675 },
  ),
];
export default defineEffect({
  id: 'weather/polar_ribbons',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4.8,
  phases: phases(['loop', 4.8]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
