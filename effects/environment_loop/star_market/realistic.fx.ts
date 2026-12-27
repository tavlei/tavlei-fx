// A night market astronomer dome opened to reveal a rotating miniature constellation. Five bright satellites wheel around a cobalt planet.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_planet_shop', period, 2.984),
  ...clockwork(
    'joint',
    'guild_constellation',
    period,
    64,
    (u, a) => ({
      p: [0.751, 1.884 + 0.059 * Math.sin(a) - 0.953, 0.177],
      spin: [16 * Math.sin(2 * a), 26 * Math.sin(a), -360 * u],
    }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'lights',
    [0.711, 0.359, 0.17],
    0.292,
    period,
    1.067,
    [0.046, 0.708, 0.012],
    [0.061, 0.176],
    swell('#95fbff', '#a884ff'),
    glow(1.339, 3, sprite('pit_star')),
    { count: 5, rate: 9, noise: 0.099, turn: [-41, 48] },
  ),
  ...lamplight('field', [0.751, 0.887, 0.127], period, 1.127, pulseTone('#53cdec', '#79acff', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/star_market',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
