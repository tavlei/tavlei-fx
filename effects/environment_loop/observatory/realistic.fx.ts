// A brass reflecting telescope on a verdigris dome tracks a bright transit. Blue sparks trail across the arc of its eyepiece.
import { nib } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, puffs } from '../../../spec/src/habitat';
import { clockwork, plot, lamplight } from '../../../spec/src/machinery';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, glow, phases, ring, colors } from '../../../spec/src/layers';
const period = 4;
const emitters: Emitter[] = [
  ...plot('copper_dome', period, 2.763, 1, -19),
  ...clockwork('tube', 'star_tube', period, 60, (_, a) => ({
    p: [0, 0.841, 0],
    spin: [0, 44 * Math.sin(a) - 15, 13 + 13 * Math.cos(a)],
  })),
  ...puffs(
    'stardust',
    [0, 0.716, -0.203],
    0.839,
    period,
    1.212,
    [0.056, 0.265, 0.017],
    [0.072, 0.361],
    swell('#bffbff', '#947cff'),
    glow(1.513, 3, sprite('sky_sparkle')),
    { rate: 22, count: 2, noise: 0.074 },
  ),
  ...curtain(
    'sky',
    [0, 0.995, -0.61],
    2.639,
    period,
    pulseTone('#24397a', '#62288c', 0.628, 0.824),
    'scribe_halo',
    { order: -2 },
  ),
  ...ring(20, (a, i) =>
    nib(
      'star_' + i,
      [1.293 * Math.cos(a), 1.316 + 0.395 * Math.sin(a), -0.362],
      i % 5 ? 0.184 : 0.489,
      0.831,
      swell('#fff9cd', '#8af6ff'),
      { phase: 'loop', time: i * 0.2, texture: sprite('sky_sparkle') },
    ),
  ),
  ...lamplight('blue', [0, 0.827, -0.15], period, 1.694, pulseTone('#306cec', '#3efbfe', 0.381, 0.482), -1),
];
export default defineEffect({
  id: 'environment_loop/observatory',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 89,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
