// A dipping rack lifts two bright spools out of a pair of dye baths, dripping blue and pink.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, flue } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...plot('dye_work', period, 2.568),
  ...clockwork(
    'rack',
    'dipping_rack',
    period,
    54,
    (u, a) => ({ p: [0.587, 0.581 - 0.319 * Math.cos(a), 0.122] }),
    { smooth: true },
  ),
  ...[-1, 1].flatMap((s, i) =>
    puffs(
      'dye_' + i,
      [0.589 + 0.249 * s, 0.344, 0.187],
      0.076,
      period,
      0.543,
      [0, -0.139, 0.072],
      [0.041, 0.137],
      swell('#fffced', i ? '#ee4d8f' : '#2077df'),
      paint(sprite('lens_drop'), 3, 1.209),
      { rate: 11, gravity: 3.983 },
    ),
  ),
  ...flue('flue', [-0.93, 1.19, -0.344], period, 0.672, -0.152),
];
export default defineEffect({
  id: 'environment_loop/dyer_shop',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 97,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
