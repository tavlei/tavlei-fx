// A stone fish shed with a sorting pier, drying hooks and a hand winch. Two fresh catches swing from the same cord beneath a winch.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...plot('guild_fishery', period, 2.984),
  ...clockwork(
    'joint',
    'guild_catch',
    period,
    72,
    (u, a) => ({ p: [0.466, 1.709 - 0.953, 0.014], spin: [0, 28 * Math.sin(a), 20 * Math.cos(2 * a)] }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'drip',
    [0.464, -0.209, 0.043],
    0.161,
    period,
    0.481,
    [0, -0.136, 0.071],
    [0.024, 0.069],
    fade('#d7fbff', '#61d8ef'),
    glow(1.329),
    { gravity: 4.814, rate: 6, count: 3 },
  ),
  ...lamplight('door', [-0.567, 0.046, 0.464], period, 0.675, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/fish_market',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
