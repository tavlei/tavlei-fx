// Twin streams of bright air bubbles rise at different speeds through underwater light shafts.
import { horizon, windborne } from '../../../spec/src/season';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...horizon('water_floor', 'cloud', [0, -0.589, -0.454], 2.637, period, 1, '#14235c', 0.95, -7, 9, 1.243),
  ...horizon('shafts', 'fan', [0, 0.193, -0.283], 3.228, period, 1, '#277fbb', 0.969, -4, -14, 1.243),
  ...horizon('caustic', 'veil', [0.02, 0.284, -0.148], 3.094, period, 2, '#1c9597', 0.664, -3, 161, 1.243),
  ...windborne(
    'broad',
    'pearl',
    period,
    16,
    [-0.184, -1.037, 0.103],
    [0.187, 1.117, 0.031],
    2.041,
    [0.236, 0.629],
    '#38bada',
    '#b5eeff',
    { spread: 1.926, cycles: 2, mist: 0.203 },
  ),
  ...windborne(
    'tiny',
    'pearl',
    period,
    24,
    [0.041, -1.166, 0.165],
    [-0.127, 1.32, 0.022],
    1.822,
    [0.092, 0.271],
    '#396e99',
    '#7bdae2',
    { spread: 2.271, cycles: 2, mist: 0.107 },
  ),
];
export default defineEffect({
  id: 'weather/bubble_current',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 105,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
