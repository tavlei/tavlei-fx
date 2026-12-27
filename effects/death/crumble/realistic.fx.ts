// A stone sentinel loses its light. The heavy blocks fall first, followed by finer fragments and a low drifting cloud.
import { prop } from '../../../spec/src/skyfall';
import { inks } from '../../../spec/src/channel';
import { dustRoll } from '../../../spec/src/momentum';
import { stage, dais, vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  chips,
  bounce,
  gradient,
  fade,
  swell,
  paint,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const stone = gradient([0, '#e8d9ba', 1], [0.513, '#977861', 1], [0.871, '#72544a', 0.623], [1, '#563931', 0]);
const emitters: Emitter[] = [
  ...dais(2.697, 2.616, swell('#ae875c', '#584638'), 'gate_silt'),
  ...stage('guardian', 'sentinel', [0, 0.071, 0], 0, 0.923, 1.188, {
    hue: stone,
    gain: 1.233,
    curve: [
      [0, 1],
      [0.684, 1],
      [0.794, 0.881],
      [1, 0.633],
    ],
  }),
  ...[-1, 1].flatMap((s, i) =>
    stage('fist_' + i, 'gauntlet', [s * 0.766, 0.749, 0.043], 0, 0.687, 1.126, {
      spin: [4, 13, s * 16],
      hue: stone,
      gravity: 3.161,
    }),
  ),
  ...ring(9, (a, i) =>
    at(
      radial(a, 0.273, 0.913 + (0.904 * (i % 4)) / 3),
      part({
        id: 'masonry_' + i,
        phase: 'release',
        lifetime: 1.784,
        velocity: radial(a, 0.641 + 0.147 * (i % 3), 0.412),
        gravity: 8.81,
        collision: { ...bounce, bounce: 0.173, lifetimeLoss: 0.123 },
        rotation3d: [i * 11, i * 61, i * 73],
        size: 0.174 + 0.089 * (i % 4),
        color: vanishCoat('#c69a76', 0.611),
        render: prop('basalt', 1, 1.263),
      }),
      i * 0.023,
    ),
  ),
  ...at(
    [0, 0.949, 0],
    part({
      id: 'pieces',
      phase: 'release',
      count: 83,
      shape: sphere(0.461),
      velocity: [0.113, 0.236, 0],
      gravity: 6.873,
      collision: bounce,
      speed: [0.496, 1.649],
      lifetime: [0.632, 1.474],
      rotation: [0, 358],
      textureSheet: chips,
      size: [0.094, 0.191],
      color: stone,
      render: paint(sprite('rock_chips'), 2, 1.36),
    }),
  ),
  ...ring(5, (a, i) =>
    dustRoll('ash_' + i, radial(a, 0.414, 0.227), [0.384, 0.211, 0], 1.73, 1.591, {
      phase: 'release',
      time: 0.057 * i,
      kind: 'smoke_billow',
      dye: swell('#ae8b68', '#7f675a', 0.743),
    }),
  ),
];
export default defineEffect({
  id: 'death/crumble',
  style: 'realistic',
  taxonomy: { role: 'death', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 82,
  duration: 2.877,
  phases: phases(['anticipation', 0.778], ['release', 1.51], ['dissipation', 2.877]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth', {
    neutral: inks(emitters, {
      guardian: vanishCoat('#c1c0bf', 0.6),
      masonry: vanishCoat('#a3b0bf', 0.564),
      pieces: fade('#c2c2bf', '#807a77'),
      ash: swell('#bcb7b6', '#928f8b', 0.672),
      support: fade('#999998', '#78787b'),
    }),
  }),
  emitters,
});
