// A flock of fork-tailed swallows crosses an autumn sunset at two speeds.
import { pulseTone } from '../../../spec/src/conditions';
import { lamplight } from '../../../spec/src/machinery';
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...horizon('bank', 'cloud', [-0.111, 0.34, -0.327], 3.142, period, 1, '#da8c4c', 0.882, -5, 0, 1.243),
  ...at(
    [0.359, 0.479, -0.268],
    part({
      id: 'sun',
      phase: 'loop',
      size: 1.077,
      lifetime: period + 0.0001,
      color: solid('#ffdf95'),
      render: paint('disc', -4, 1.038),
    }),
    0.008,
  ),
  ...lamplight('glow', [0.354, 0.486, -0.231], period, 1.804, pulseTone('#da7442', '#ffd466', 0.391, 0.83), -1),
  ...horizon('low', 'cloud', [0.299, -0.117, -0.113], 2.641, period, 1, '#914756', 0.793, 0, 0, 1.243),
  ...windborne(
    'birds',
    'swallow',
    period,
    8,
    [-1.523, 0.326, 0.134],
    [1.318, 0.047, 0.01],
    2.147,
    [0.212, 0.537],
    '#462445',
    '#1a213c',
    { spread: 1.315, spin: [-17, 18], cycles: 4, skew: 0.028, order: 2 },
  ),
  ...windborne(
    'tails',
    'swallow',
    period,
    6,
    [-1.411, 0.528, 0.232],
    [0.887, -0.177, -0.013],
    2.938,
    [0.078, 0.21],
    '#622345',
    '#392142',
    { spread: 1.268, cycles: 5, order: 1, skew: 0.019 },
  ),
];
export default defineEffect({
  id: 'weather/migration',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
