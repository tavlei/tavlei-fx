// An avalanche lookout on a rocky ledge with a cross-braced radio mast. The wind cups whirl as snow blows down across the sill.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 2.4;
const emitters: Emitter[] = [
  ...plot('guild_lookout', period, 2.984),
  ...clockwork(
    'joint',
    'guild_cups',
    period,
    48,
    (u, a) => ({ p: [0.611, 2.415 - 0.953, -0.105], spin: [0, -720 * u, 0] }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'snow',
    [-0.31, 1.409, 0.366],
    0.483,
    period,
    1.354,
    [0.497, -1.417, 0.167],
    [0.041, 0.09],
    swell('#ffffff', '#aecdeb', 0.953),
    paint('disc', 3, 1.191),
    { count: 5, rate: 21, noise: 0.185, gravity: 0.329 },
  ),
  ...lamplight('lamp', [-0.693, 0.493, 0.422], period, 0.717, pulseTone('#53cdec', '#79acff', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/snow_station',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 2.4,
  phases: phases(['loop', 2.4]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
