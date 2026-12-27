// A high reading room with a round window, balcony and violet spire. A loose folio floats out onto the balcony through a stream of blue sparks.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...plot('guild_library', period, 2.984),
  ...clockwork(
    'joint',
    'guild_folio',
    period,
    72,
    (u, a) => ({
      p: [-0.196 + 0.325 * Math.sin(a), 1.507 + 0.194 * Math.cos(2 * a) - 0.953, 0.834 + 0.069 * Math.sin(2 * a)],
      spin: [-15 + 8 * Math.cos(a), 23 * Math.sin(a), 14 * Math.sin(2 * a)],
    }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'lights',
    [-0.239, 0.171, 0.749],
    0.297,
    period,
    1.067,
    [0.046, 0.724, 0.012],
    [0.061, 0.176],
    swell('#b3efff', '#638beb'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 4, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
  ...lamplight('round', [0.647, 0.521, 0.486], period, 0.716, pulseTone('#53cdec', '#79acff', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/moon_library',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.6,
  phases: phases(['loop', 3.6]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
