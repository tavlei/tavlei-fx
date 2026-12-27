// Lilac and gold moths beat toward a cool crescent behind the clouds.
import { pulseTone } from '../../../spec/src/conditions';
import { lamplight } from '../../../spec/src/machinery';
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...horizon('moon', 'moon', [-0.236, 0.437, -0.219], 1.594, period, 1, '#ecfaff', 1, -3, 0, 1.243),
  ...lamplight('halo', [-0.223, 0.393, -0.287], period, 2.488, pulseTone('#4d467c', '#8792fe', 0.391, 0.83), -1),
  ...horizon('shelf', 'cloud', [0, -0.154, -0.191], 3.146, period, 1, '#6055a2', 0.881, -2, 0, 1.243),
  ...windborne(
    'yellow',
    'moth',
    period,
    13,
    [-1.342, -0.148, 0.269],
    [1.349, 0.332, 0.029],
    1.922,
    [0.133, 0.423],
    '#f4bc3e',
    '#ffed91',
    { cycles: 6, mist: 0.147, spread: 1.98, skew: 0.039 },
  ),
  ...windborne(
    'lilac',
    'moth',
    period,
    7,
    [1.273, 0.046, 0.341],
    [-1.061, -0.157, 0.02],
    2.151,
    [0.25, 0.534],
    '#9348cf',
    '#d799ff',
    { cycles: 5, mist: 0.185, spread: 1.236 },
  ),
];
export default defineEffect({
  id: 'weather/moth_rush',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
