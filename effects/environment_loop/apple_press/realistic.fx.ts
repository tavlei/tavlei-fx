// A screw press with oak braces, a barrel rack and apples stacked in a crate. A threaded jack travels down into the barrel and lifts out with its handles turning.
import { pulseTone } from '../../../spec/src/conditions';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.2;
const emitters: Emitter[] = [
  ...plot('guild_cider', period, 2.984),
  ...clockwork(
    'joint',
    'guild_press',
    period,
    64,
    (u, a) => ({ p: [0, 1.224 + 0.197 * Math.cos(a) - 0.953, -0.13], spin: [0, -183 * Math.cos(a), 0] }),
    { smooth: true, gain: 1.129 },
  ),
  ...puffs(
    'drops',
    [0, 0.019, 0.337],
    0.195,
    period,
    0.434,
    [0.041, 0.101, 0.272],
    [0.034, 0.088],
    fade('#ffe565', '#ff9c2a'),
    paint('disc', 2, 1.318),
    { rate: 13, count: 3, gravity: 4.81, start: 1.596 },
  ),
  ...lamplight('juice', [0, -0.358, 0.642], period, 0.482, pulseTone('#ffc342', '#ff8b29', 0.374, 0.84)),
];
export default defineEffect({
  id: 'environment_loop/apple_press',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 103,
  duration: 3.2,
  phases: phases(['loop', 3.2]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
