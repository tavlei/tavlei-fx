// Three green surges travel from the feet to the heart. A white pulse at the chest releases fine rising points.
import { aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  circle,
  clip,
  sheet,
  drift,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'ribbons',
    phase: 'impact',
    bursts: [
      { count: 14, time: 0 },
      { count: 13, time: 0.14 },
      { count: 10, time: 0.29 },
    ],
    lifetime: [0.54, 0.85],
    shape: circle(0.42),
    velocity: [0, 1.92, 0],
    size: [0.024, 0.073],
    noise: drift(0.177),
    color: swell('#baffad', '#28ebce'),
    render: streak(0.167, 0, 1.22),
  }),
  ...ring(5, (a, i) =>
    at(
      radial(a, 0.41, 0.02),
      part({
        id: 'feed_' + i,
        phase: 'impact',
        velocity: radial(a + Math.PI, 0.67, 1.94),
        lifetime: 0.64,
        size: 0.07,
        color: swell('#77ebbf', '#daffef'),
        render: streak(0.19, 1, 1.53),
      }),
      0.061 * i,
    ),
  ),
  ...at(
    [0, 1.13, 0],
    part({
      id: 'heart',
      phase: 'impact',
      lifetime: 0.84,
      size: 1.18,
      textureSheet: sheet,
      color: swell('#ffffff', '#ffffff', 0.69),
      render: paint(clip('heal_sparkle_r5_s705'), 1, 0.78),
    }),
    0.44,
  ),
  ...at([0, 1.11, 0], aperture('pulse', 'impact', 0, 1.33, 0.38, fade('#e3ffff', '#55d3aa')), 0.69),
  ...at(
    [0, 1.19, 0.02],
    part({
      id: 'breath',
      phase: 'dissipation',
      count: 16,
      shape: circle(0.34),
      speed: 0.36,
      velocity: [0.087, 1.08, 0],
      lifetime: [0.42, 0.76],
      size: [0.02, 0.069],
      color: swell('#e8ffd5', '#58ccbe'),
      render: glow(1.41, 2),
    }),
  ),
];
export default defineEffect({
  id: 'heal/stamina',
  style: 'realistic',
  taxonomy: { role: 'heal', attach: ['unit'], lifecycle: 'one_shot', intensity: 'defensive', perf: 'pc' },
  seed: 75,
  duration: 1.67,
  phases: phases(['impact', 0.86], ['dissipation', 1.67]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    neutral: {
      ribbons: swell('#f1eedf', '#b3c7ba'),
      heart: swell('#fffbdf', '#e0ce92'),
      breath: swell('#fff7e2', '#e6cd8e'),
      pulse: fade('#fffede', '#90a8a6'),
    },
  }),
  emitters,
});
