// Pulses of air rise from a kelp bed. Small bubbles drift out first and larger bubbles collect in a stream over the fronds.
import { pulseTone } from '../../../spec/src/conditions';
import { fixture, curtain, foot, puffs } from '../../../spec/src/habitat';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, swell, paint, glow, phases, radial, ring, colors } from '../../../spec/src/layers';
const period = 3.54;
const emitters: Emitter[] = [
  ...fixture('bladderweed', period, 1.168, [0, -0.932, 0], -19, 1.172),
  ...foot('pool', period, 2.319, -0.945, '#1e7282', sprite('zone_puddle_pool')),
  ...curtain(
    'depth',
    [0, 0.011, -0.234],
    2.557,
    period,
    pulseTone('#19496a', '#245987', 0.731, 0.894),
    'scribe_halo',
    { order: -3 },
  ),
  ...ring(3, (a, i) =>
    puffs(
      'breath_' + i,
      radial(a, 0.233, -0.729 + 0.113 * i),
      0.146,
      period,
      1.72,
      [0.073, 0.993 + i * 0.081, 0],
      [0.072, 0.22 + i * 0.066],
      swell('#c1eaff', '#98fffc'),
      paint(sprite('spring_sheen'), 2, 1.486),
      {
        rate: 13 - i * 2,
        count: 2,
        noise: 0.158,
        turn: [-17, 18],
        speed: [0.066, 0.158],
        scale: [
          [0, 0.193],
          [0.338, 0.714],
          [0.926, 1.193],
          [1, 0.1],
        ],
      },
    ),
  ),
  ...puffs(
    'light',
    [0, -0.678, 0.091],
    0.273,
    period,
    2.121,
    [-0.061, 0.973, 0],
    [0.037, 0.091],
    swell('#ecfffe', '#68bddc'),
    glow(1.271, 3),
    { rate: 23, count: 4, noise: 0.188, speed: [0.016, 0.083] },
  ),
];
export default defineEffect({
  id: 'environment_loop/bubbles',
  style: 'realistic',
  taxonomy: { role: 'environment_loop', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 87,
  duration: 3.54,
  phases: phases(['loop', 3.54]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
