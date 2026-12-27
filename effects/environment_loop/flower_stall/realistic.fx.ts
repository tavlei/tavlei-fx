// A flower cart on two iron wheels under a striped awning. A butterfly banks low above each cluster of flowers.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_flower_cart', period, 2.984),
  ...clockwork(
    'joint',
    'guild_butterfly',
    period,
    64,
    (u, a) => ({
      p: [0.827 * Math.sin(a), 1.391 + 0.271 * Math.cos(2 * a) - 0.953, 0.617 + 0.163 * Math.sin(3 * a)],
      spin: [15 * Math.sin(3 * a), -41 * Math.cos(a), 27 * Math.sin(a)],
    }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'lights',
    [0, 0.239, 0.127],
    0.619,
    period,
    1.067,
    [0.046, 0.304, 0.012],
    [0.061, 0.176],
    swell('#ffbaed', '#e66eac'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 4, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
];
export default defineEffect({
  id: 'environment_loop/flower_stall',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
