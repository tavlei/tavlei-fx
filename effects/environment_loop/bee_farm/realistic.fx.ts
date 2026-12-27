// A beekeeper cabin, stacked skeps and a low garden fence. A bee traces a sideways figure eight above the high and low hives.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...plot('guild_apiary', period, 2.984),
  ...clockwork(
    'joint',
    'guild_bee',
    period,
    72,
    (u, a) => ({
      p: [0.243 + 0.853 * Math.sin(a), 1.397 + 0.263 * Math.cos(2 * a) - 0.953, 0.398 + 0.403 * Math.sin(2 * a)],
      spin: [
        19 * Math.sin(a),
        (Math.atan2(-0.806 * Math.cos(2 * a), 0.853 * Math.cos(a)) * 180) / Math.PI,
        11 * Math.cos(2 * a),
      ],
    }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'lights',
    [0.544, -0.025, 0.227],
    0.521,
    period,
    1.067,
    [0.046, 0.311, 0.012],
    [0.061, 0.176],
    swell('#ffdf47', '#f9a933'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 3, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
];
export default defineEffect({
  id: 'environment_loop/bee_farm',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
