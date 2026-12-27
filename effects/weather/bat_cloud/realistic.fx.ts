// Small and large bats rise past a copper harvest moon and scatter into violet haze.
import { pulseTone } from '../../../spec/src/conditions';
import { lamplight } from '../../../spec/src/machinery';
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...at(
    [0.107, 0.437, -0.253],
    part({
      id: 'luna',
      phase: 'loop',
      size: 1.314,
      lifetime: period + 0.0001,
      color: solid('#ff9b54'),
      render: paint('disc', -6, 1.038),
    }),
    0.008,
  ),
  ...lamplight('bloom', [0.107, 0.437, -0.238], period, 2.099, pulseTone('#b95345', '#ffaa52', 0.391, 0.83), -1),
  ...horizon('mist', 'cloud', [0.043, -0.15, -0.036], 2.977, period, 2, '#774d8c', 0.655, -4, 0, 1.243),
  ...windborne(
    'bats',
    'bat',
    period,
    23,
    [-0.31, -0.786, 0.06],
    [0.416, 1.334, -0.039],
    1.526,
    [0.122, 0.347],
    '#71477c',
    '#391c49',
    { cycles: 4, spin: [-34, 21], spread: 1.864 },
  ),
  ...windborne(
    'lead',
    'bat',
    period,
    7,
    [-1.372, -0.123, 0.288],
    [1.356, 0.193, -0.043],
    1.947,
    [0.391, 0.746],
    '#512961',
    '#211735',
    { spread: 1.563, cycles: 5, skew: 0.037, mist: 0.068 },
  ),
];
export default defineEffect({
  id: 'weather/bat_cloud',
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
