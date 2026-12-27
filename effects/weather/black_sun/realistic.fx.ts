// A cool sphere crosses the sun and leaves a ragged copper rim of light.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...horizon('rim', 'corona', [0, 0.192, -0.2], 3.067, period, 2, '#f16e25', 1, -4, 0, 1.243),
  ...horizon('halo', 'rays', [0, 0.192, -0.3], 2.538, period, 1, '#efa135', 0.947, -3, 21, 1.243),
  ...at(
    [0, 0.194, -0.117],
    part({
      id: 'shadow',
      phase: 'loop',
      size: 1.623,
      lifetime: period + 0.0001,
      color: solid('#1c1832'),
      render: paint('disc', 0, 1.038),
    }),
    0.008,
  ),
  ...horizon('tongues', 'corona', [0, 0.192, -0.09], 2.867, period, 1, '#ffee92', 0.835, 1, 0, 1.243),
  ...horizon('cloud', 'cloud', [-0.183, -0.579, 0.239], 2.968, period, 1, '#743043', 0.726, 2, 0, 1.243),
  ...windborne(
    'embers',
    'ash',
    period,
    13,
    [0, -0.412, 0.199],
    [0.131, 0.839, 0.023],
    1.916,
    [0.082, 0.214],
    '#ffb542',
    '#902638',
    { mist: 0.121, cycles: 2 },
  ),
];
export default defineEffect({
  id: 'weather/black_sun',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'dark',
  elements: colors('dark'),
  emitters,
});
