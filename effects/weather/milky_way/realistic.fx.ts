// A spiral galaxy and distant star field wheel above an indigo cloud shelf.
import { pulseTone } from '../../../spec/src/conditions';
import { lamplight } from '../../../spec/src/machinery';
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 4.8;
const emitters: Emitter[] = [
  ...horizon('nebula', 'spiral', [-0.04, 0.252, -0.449], 3.137, period, 1, '#6558e7', 1, -5, 34, 1.627),
  ...horizon('arms', 'spiral', [-0.061, 0.294, -0.19], 2.514, period, 1, '#f8b8dd', 0.875, -2, 41, 1.467),
  ...horizon('edge', 'cloud', [0, -0.654, 0.121], 3.27, period, 2, '#342a6c', 0.832, 1, 0, 1.243),
  ...lamplight('core', [0, 0.248, -0.084], period, 0.87, pulseTone('#c277ee', '#ffdbb3', 0.391, 0.83), -1),
  ...windborne(
    'stars',
    'star',
    period,
    28,
    [-1.281, 0.002, 0.017],
    [0.641, 0.061, 0.021],
    3.811,
    [0.078, 0.276],
    '#fcfbff',
    '#82b5ff',
    { spread: 2.134, mist: 0.037, cycles: 3, skew: 0.015 },
  ),
];
export default defineEffect({
  id: 'weather/milky_way',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 4.8,
  phases: phases(['loop', 4.8]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
