// A glass carriage follows the sag of a cable between two towers. The windows shine at dusk as a gust blows snow through the pass.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('cable_posts', period, 3.423),
  ...clockwork(
    'cabin',
    'gondola_cradle',
    period,
    60,
    (_, a) => {
      const x = -1.058 * Math.cos(a);
      return {
        p: [x, 0.815 + 0.129 * x + 0.187 * x * x - 1.413 * 0.718, 0.017],
        spin: [0, -16, -5 * Math.cos(a)],
        size: 0.718,
      };
    },
    { smooth: true },
  ),
  ...puffs(
    'snow',
    [-1.13, 1.562, -0.177],
    0.573,
    period,
    2.388,
    [0.813, -0.903, 0.077],
    [0.034, 0.124],
    swell('#f9ffff', '#8daefa'),
    paint(sprite('snow_flake_soft'), 3, 1.473),
    { rate: 23, count: 5, speed: [0.026, 0.157], noise: 0.129 },
  ),
  ...curtain(
    'mist',
    [0, 0.33, -0.559],
    3.257,
    period,
    pulseTone('#242853', '#3c6489', 0.51, 0.791),
    'scribe_halo',
    { order: -2 },
  ),
];
export default defineEffect({
  id: 'environment_loop/cable_car',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
