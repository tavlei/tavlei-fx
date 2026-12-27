// Broad rays pass beneath the surface and bubbles trail through the water column.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 4.8;
const emitters: Emitter[] = [
  ...horizon('water_depth', 'cloud', [0.2, 0.715, -0.526], 2.786, period, 1, '#12365e', 0.881, -6, -13, 1.243),
  ...horizon('deep', 'veil', [0.051, 0.117, -0.335], 3.203, period, 1, '#20619d', 0.728, -5, 179, 1.243),
  ...horizon('surface', 'fan', [-0.047, 0.26, -0.14], 2.968, period, 2, '#42bbb6', 0.811, -4, -13, 1.243),
  ...windborne(
    'school',
    'ray',
    period,
    7,
    [-1.224, 0.273, 0.086],
    [0.794, -0.138, 0.037],
    3.001,
    [0.481, 0.884],
    '#74d6c8',
    '#225393',
    { cycles: 3, spread: 1.412, mist: 0.062, spin: [-28, 28], skew: 0.026 },
  ),
  ...windborne(
    'trail',
    'pearl',
    period,
    16,
    [0.134, -0.906, 0.282],
    [-0.147, 0.892, 0.01],
    2.267,
    [0.081, 0.173],
    '#449fc2',
    '#adefff',
    { spread: 2.096, mist: 0.173 },
  ),
];
export default defineEffect({
  id: 'weather/manta_pass',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4.8,
  phases: phases(['loop', 4.8]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
