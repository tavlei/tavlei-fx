// A sorting office with mail slots and roof-mounted pigeon loft. A sealed envelope bobs and banks above its pigeonholes.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.8;
const emitters: Emitter[] = [
  ...plot('guild_post', period, 2.984),
  ...clockwork(
    'joint',
    'guild_letter',
    period,
    56,
    (u, a) => ({
      p: [0.454 + 0.241 * Math.sin(a), 1.413 + 0.452 * Math.cos(a) - 0.953, 0.832 + 0.15 * Math.sin(2 * a)],
      spin: [26 * Math.sin(a), 31 * Math.cos(a), -19 * Math.sin(2 * a)],
    }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'lights',
    [0.398, 0.093, 0.794],
    0.199,
    period,
    1.067,
    [0.046, 0.764, 0.012],
    [0.061, 0.176],
    swell('#fff3de', '#f4a659'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 3, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
];
export default defineEffect({
  id: 'environment_loop/sorting_office',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 2.8,
  phases: phases(['loop', 2.8]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
