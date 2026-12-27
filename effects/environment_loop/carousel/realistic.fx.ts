// Four carved horses circle beneath a striped canopy. Brass poles glint as they pass the front of the roundabout.
import { nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { clockwork, plot } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('merry_band', period, 3.139),
  ...clockwork('steeds', 'wooden_ponies', period, 80, (t) => ({ p: [0, -0.951, 0], spin: [0, t * 180 + 23, 0] }), {
    gain: 0.955,
  }),
  ...ring(8, (a, i) =>
    nib('light_' + i, radial(a, 1.119, 0.733), 0.437, 0.87, swell('#ff8d2c', '#ffde4b'), {
      phase: 'loop',
      time: i * 0.5,
      texture: 'soft_circle',
    }),
  ),
  ...puffs(
    'luster',
    [0, 0.461, 0],
    1.039,
    period,
    1.035,
    [0.034, -0.16, 0.046],
    [0.099, 0.223],
    swell('#ffcd63', '#ff761b'),
    glow(1.713, 3, sprite('sky_sparkle')),
    { rate: 23, count: 2, turn: [-41, 65], noise: 0.09 },
  ),
];
export default defineEffect({
  id: 'environment_loop/carousel',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 91,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
