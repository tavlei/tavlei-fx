// A deliberately muted deflection. Segments of a glancing pressure wave collapse into a dry puff and a handful of short grit trails.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  fade,
  swell,
  paint,
  streak,
  phases,
  part,
  stable,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'ping',
    phase: 'impact',
    lifetime: 0.087,
    size: 0.36,
    color: fade('#f0dbc0', '#9d7659'),
    render: paint(sprite('contact_burst'), 2, 1.32),
  }),
  part({
    id: 'puff',
    phase: 'impact',
    lifetime: 0.44,
    size: 0.83,
    count: 2,
    rotation: [-33, 32],
    textureSheet: sheet,
    velocity: [0.12, 0.41, 0],
    color: swell('#cec3ad', '#827968'),
    render: paint(sprite('smoke_billow'), -2),
  }),
  ...ring(9, (a, i) => [
    part({
      id: 'pressure_' + i,
      phase: 'impact',
      lifetime: 0.176 + 0.012 * (i % 3),
      size: 0.083,
      velocity: [stable(1.4 * Math.cos(a)), stable(1.23 * Math.sin(a) + 0.25), 0],
      color: fade('#f4e8ce', '#746a68', 0.73),
      render: streak(0.076, 1, 1, sprite('ground_flash_b')),
    }),
  ]),
  part({
    id: 'deflection',
    phase: 'impact',
    time: 0.037,
    lifetime: [0.1, 0.29],
    size: [0.017, 0.035],
    count: 7,
    shape: sphere(0.064),
    velocity: [0.95, 0.45, 0.06],
    speed: [0.5, 1.2],
    gravity: 4.6,
    color: fade('#ffd888', '#9d6b3c'),
    render: streak(0.053, 2, 1.15),
  }),
];
export default defineEffect({
  id: 'impact/resist',
  style: 'realistic',
  taxonomy: { role: 'impact', attach: ['point', 'unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 67,
  duration: 0.47,
  phases: phases(['impact', 0.1], ['dissipation', 0.47]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
