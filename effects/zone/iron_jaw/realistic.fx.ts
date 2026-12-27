// Twin rows of iron teeth snap together on a bronze trigger. The moving jaw shudders before it opens and releases steam.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, weld } from '../../../spec/src/machinery';
import { piston, hazard } from '../../../spec/src/dungeon';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3;
const emitters: Emitter[] = [
  ...hazard(period, '#f5591b'),

  ...plot('chomper', period, 2.453, 1.286, 0, -0.886),
  ...clockwork(
    'mouth',
    'chomper',
    period,
    60,
    (_, a, i) => {
      const u = i / 60,
        f = piston(u, 0.409, 0.487, 0.656, 0.893),
        q = 1 - f;
      return {
        p: [0, -0.134 + 0.359 * q, -0.574 * q],
        spin: [-180 + 67 * q + 3 * Math.sin(8 * a) * f, 0, 0],
        size: 1.286,
      };
    },
    { smooth: true, gain: 1.282 },
  ),
  ...ring(5, (a, i) => weld('clang_' + i, radial(a, 0.517, -0.497), 1.431 + 0.029 * i, 12)),
  ...puffs(
    'steam',
    [0, -0.431, -0.111],
    0.113,
    period,
    0.819,
    [0.07, 0.799, 0],
    [0.639, 1.079],
    swell('#ddd0ba', '#89899a', 0.807),
    paint(sprite('smoke_wisp'), 1, 1.14),
    { rate: 2, start: 1.726, sheet, count: 5, noise: 0.127 },
  ),
];
export default defineEffect({
  id: 'zone/iron_jaw',
  style: 'realistic',
  taxonomy: { role: 'zone', attach: ['area'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 93,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
