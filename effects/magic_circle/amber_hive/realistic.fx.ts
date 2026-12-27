// A ring of amber cells pulses around a central hexagon. Six golden beads jump from one corner to the next as tiny sparks drift upward.
import { thread, nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { sealFace, corona } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, glow, phases, radial, tau, ring, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#d67712',
  fire = '#ffea4b';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('hive', period, ink, fire, { size: 3.472 }),

  ...ring(6, (a, i) => [
    ...thread('honey_' + i, radial(a, 0.86, -0.677), radial(a + tau / 6, 0.86, -0.677), 0.115, 0.571, light, {
      phase: 'loop',
      time: 0.472 * i,
      rise: 0.589,
      count: 6,
      spread: 0.031,
    }),
    ...nib('cell_' + i, radial(a, 0.861, -0.643), 0.513, 0.832, swell('#ffffbc', '#fe9315'), {
      phase: 'loop',
      time: 0.471 * i + 0.428,
      texture: sprite('optic_guard'),
    }),
  ]),
  ...puffs(
    'nectar',
    [0, -0.719, 0.013],
    0.404,
    period,
    1.286,
    [0.083, 0.773, 0],
    [0.067, 0.161],
    swell('#fff3a8', '#ef8824'),
    glow(1.586, 3, sprite('pit_star')),
    { rate: 21, count: 2, noise: 0.19 },
  ),
  ...corona('queen', [0, -0.423, 0.05], period, '#e57b1b', '#fff49c', 0.81),
];
export default defineEffect({
  id: 'magic_circle/amber_hive',
  style: 'realistic',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 94,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
