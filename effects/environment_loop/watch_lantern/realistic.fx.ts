// A square timber watch with crossed braces and a shaded lamp bracket. A lantern swings on a tall beam. Windows and tassel give off warm light.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_lantern_tower', period, 2.984),
  ...clockwork(
    'joint',
    'guild_lantern',
    period,
    64,
    (u, a) => ({ p: [1.031, 1.921 - 0.953, 0.552], spin: [0, 17 * Math.cos(2 * a), 16 * Math.sin(2 * a)] }),
    { smooth: true, gain: 1.129 },
  ),
  ...lamplight('window', [0, 0.683, 0.623], period, 0.737, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
  ...puffs(
    'lights',
    [1.021, 0.32, 0.551],
    0.186,
    period,
    1.067,
    [0.046, 0.444, 0.012],
    [0.061, 0.176],
    swell('#ffec9d', '#fd8555'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 3, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
];
export default defineEffect({
  id: 'environment_loop/watch_lantern',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
});
