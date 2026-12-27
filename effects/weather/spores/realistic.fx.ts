// A small colony exhales spores in shifting currents. The smallest spores hang and glow while heavier seed pods drift back down.
import { inks } from '../../../spec/src/channel';
import { pulseTone } from '../../../spec/src/conditions';
import { fixture, curtain, foot, puffs, airborne } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, swell, solid, paint, glow, phases, colors } from '../../../spec/src/layers';
const period = 3.852;
const emitters: Emitter[] = [
  ...fixture('toadstool', period, 1.106, [-0.176, -0.928, 0], 17, 1.106),
  ...foot('forest', period, 2.317, -0.953, '#375534'),
  ...curtain(
    'shade',
    [0, -0.136, -0.241],
    2.241,
    period,
    pulseTone('#304938', '#5f6631', 0.479, 0.657),
    'scribe_halo',
    { order: -3 },
  ),
  ...puffs(
    'dust',
    [-0.092, -0.476, 0.031],
    0.438,
    period,
    2.054,
    [0.158, 0.479, 0],
    [0.026, 0.133],
    swell('#ffe8a7', '#b1f96b'),
    glow(1.569, 3),
    { count: 5, rate: 24, noise: 0.163, speed: [0.088, 0.214] },
  ),
  ...airborne(
    'pods',
    22,
    1.782,
    0.936,
    [0.059, 0.142, 0],
    [0.087, 0.228],
    swell('#c1f584', '#e6cc5b'),
    paint(sprite('poison_bubble'), 2, 1.262),
    { speed: [0.075, 0.194], noise: 0.14, gravity: 0.127 },
  ),
  ...puffs(
    'smoke',
    [-0.108, -0.417, -0.109],
    0.187,
    period,
    1.581,
    [0.081, 0.509, 0],
    [0.891, 1.176],
    swell('#788a42', '#a3bf6a', 0.659),
    paint(sprite('smoke_wisp'), -2),
    { noise: 0.126, rate: 14, sheet },
  ),
];
export default defineEffect({
  id: 'weather/spores',
  style: 'realistic',
  taxonomy: { role: 'weather', attach: ['area', 'screen'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.852,
  phases: phases(['loop', 3.852]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature', {
    poison: inks(emitters, {
      structure: solid('#c284cf'),
      forest: solid('#35164b', 0.794),
      shade: pulseTone('#3e2a4d', '#483068', 0.643, 0.814),
      dust: swell('#eaff83', '#bded52'),
      pods: swell('#e798ff', '#9bd82a'),
      smoke: swell('#86438d', '#be56ca', 0.646),
    }),
  }),
  emitters,
});
