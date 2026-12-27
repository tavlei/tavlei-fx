// A striped balloon drifts above a bank of clouds. The burner flares beneath the envelope as the basket rises and gently lists.
import { nib } from '../../../spec/src/channel';
import { foot, puffs } from '../../../spec/src/habitat';
import { clockwork } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...foot('shade', period, 1.994, -0.924, '#282443'),
  ...clockwork(
    'balloon',
    'cloud_basket',
    period,
    40,
    (_, a) => ({
      p: [0.286 * Math.cos(a), -0.731 - 0.149 * Math.sin(a), 0.141 * Math.sin(a)],
      spin: [0, -17 + 19 * Math.sin(a), 4 * Math.cos(a)],
      size: 0.884,
    }),
    { smooth: true },
  ),
  ...ring(20, (a, i) => [
    ...nib(
      'fuel_' + i,
      [0.273 * Math.cos(a), -0.194 - 0.149 * Math.sin(a), 0.146],
      0.429 + 0.13 * Math.sin(2 * a),
      0.384,
      swell('#ffbc47', '#ff7122', 0.881),
      { phase: 'loop', time: i * 0.2, texture: 'soft_circle', intensity: 1.831 },
    ),
  ]),
  ...puffs(
    'mists',
    [-1.146, -0.618, -0.241],
    0.173,
    period,
    2.367,
    [0.917, 0.107, 0.019],
    [0.587, 1.214],
    swell('#acd4f4', '#64689b', 0.79),
    paint(sprite('smoke_wisp'), -1, 1.29),
    { rate: 14, sheet, noise: 0.077 },
  ),
];
export default defineEffect({
  id: 'environment_loop/hot_air_balloon',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
