// A timber loom with a stepped canopy, coloured warp and two side rolls. A pointed shuttle runs across the warp, slowing at each turn.
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  ...plot('guild_weave', period, 2.984),
  ...clockwork(
    'joint',
    'guild_shuttle',
    period,
    48,
    (u, a) => ({
      p: [0.596 * Math.cos(2 * a), 0.897 - 0.953, 0.338 + 0.053 * Math.sin(2 * a)],
      spin: [0, 7 * Math.cos(2 * a), 0],
    }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'lights',
    [0.008, -0.032, 0.394],
    0.43,
    period,
    1.067,
    [0.046, 0.257, 0.012],
    [0.061, 0.176],
    swell('#ffca88', '#eb653a'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 2, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
];
export default defineEffect({
  id: 'environment_loop/weavers_loom',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
