// A copper brewery with three fermentation vats and a high vent. A side lever rocks with pressure as clouds of steam leave the column.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, flue } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.8;
const emitters: Emitter[] = [
  ...plot('guild_brewery', period, 2.984),
  ...clockwork(
    'joint',
    'guild_tap',
    period,
    56,
    (u, a) => ({ p: [0.036, 1.532 - 0.953, 0.479], spin: [0, 0, 12 + 42 * Math.sin(a)] }),
    { smooth: true, gain: 1.129 },
  ),
  ...flue('smoke', [0.829, 1.557, -0.476], period, 0.583, -0.16, false),
  ...puffs(
    'lights',
    [0.822, 0.379, 0.479],
    0.116,
    period,
    1.067,
    [0.046, 0.414, 0.012],
    [0.061, 0.176],
    swell('#fff8a1', '#d7ad54'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 3, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
];
export default defineEffect({
  id: 'environment_loop/brewery',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 2.8,
  phases: phases(['loop', 2.8]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
