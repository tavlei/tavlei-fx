// A half-timbered stable with an open stall and a hay rack. A pony sniffs the air, leans over the sill and dips its muzzle.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.6;
const emitters: Emitter[] = [
  ...plot('guild_stable', period, 2.984),
  ...clockwork(
    'joint',
    'guild_pony',
    period,
    72,
    (u, a) => ({
      p: [0.366, 1.066 + 0.121 * Math.cos(a) - 0.953, 0.499 + 0.044 * Math.sin(a)],
      spin: [13 + 22 * Math.cos(a), 23 * Math.sin(a), 9 * Math.sin(2 * a)],
    }),
    { smooth: true, gain: 1.129 },
  ),
  ...lamplight('stall', [-0.609, -0.01, 0.391], period, 0.739, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
  ...puffs(
    'breath',
    [0.35, 0.092, 0.914],
    0.069,
    period,
    0.622,
    [0.167, 0.184, 0.226],
    [0.159, 0.384],
    swell('#ffefcf', '#a6b8cb', 0.607),
    paint(sprite('smoke_wisp'), 3, 1.22),
    { sheet, rate: 7, noise: 0.046 },
  ),
];
export default defineEffect({
  id: 'environment_loop/stable',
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
