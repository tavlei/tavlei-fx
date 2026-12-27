// Two nested light rings hold around a pale sun while thin clouds move in front.
import { pulseTone } from '../../../spec/src/conditions';
import { lamplight } from '../../../spec/src/machinery';
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 4.2;
const emitters: Emitter[] = [
  ...horizon('rain_cloud', 'cloud', [0.129, 0.163, -0.853], 3.457, period, 1, '#51426b', 0.984, -8, 27, 1.243),
  ...horizon('haze', 'cloud', [0.031, 0.02, -0.727], 3.248, period, 1, '#7090ac', 0.936, -6, 0, 1.243),
  ...horizon('outer', 'corona', [0, 0.115, -0.31], 3.082, period, 2, '#ed8c35', 0.913, -4, 0, 1.243),
  ...horizon('inner', 'corona', [0, 0.115, -0.291], 2.316, period, 2, '#ffe7ad', 1, -3, 17, 1.243),
  ...at(
    [0, 0.115, -0.249],
    part({
      id: 'sun',
      phase: 'loop',
      size: 0.862,
      lifetime: period + 0.0001,
      color: solid('#ffda93'),
      render: paint('disc', -1, 1.038),
    }),
    0.008,
  ),
  ...lamplight('glow', [0, 0.113, -0.069], period, 1.371, pulseTone('#ffac32', '#fff4bb', 0.391, 0.83), -1),
  ...windborne(
    'wind',
    'cloud',
    period,
    5,
    [-1.364, -0.384, 0.044],
    [0.878, 0.019, 0.027],
    2.979,
    [0.531, 0.996],
    '#bd9179',
    '#e7ba83',
    { spread: 0.817, skew: 0.041, spin: [-7, 8], alpha: 0.721, cycles: 2 },
  ),
  ...horizon('outer_trim', 'corona', [0, 0.115, -0.361], 3.34, period, 1, '#352036', 0.98, -5, 7, 0.935),
];
export default defineEffect({
  id: 'weather/double_halo',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4.2,
  phases: phases(['loop', 4.2]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
