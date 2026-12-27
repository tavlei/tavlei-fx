// Fragments of plated metal converge along tilted paths, latch around the waist and sprout a vertical power-on pulse.
import { aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  circle,
  clip,
  sheet,
  fade,
  swell,
  paint,
  glow,
  streak,
  flat,
  taper,
  phases,
  part,
  at,
  stroke,
  stable,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const parts = ring(16, (a, i) => {
  const r = 1.12 + 0.27 * (i % 3),
    y = 0.25 + 0.466 * (i % 5),
    time = 0.031 * (i % 6),
    life = 0.722 - time;
  const start = radial(a, r, y),
    speed: Vec3 = [stable(-start[0] / life), stable((0.92 - y) / life), stable(-start[2] / life)];
  return [
    ...at(
      start,
      part({
        id: 'plate_' + i,
        phase: 'anticipation',
        anchor: 'target',
        size: 0.13 + (i % 4) * 0.031,
        lifetime: life,
        velocity: speed,
        rotation3d: [i * 21, -i * 18, i * 16],
        color: swell('#7391a5', '#e8f3fd'),
        render: taper(0.46, 0.22, 1.15, { file: 'textures/toon/solid.png' }, 0, 5),
      }),
      time,
    ),
    ...at(
      start,
      part({
        id: 'trace_' + i,
        phase: 'anticipation',
        anchor: 'target',
        size: 0.036,
        lifetime: life,
        velocity: speed,
        color: swell('#365d8a', '#acdcff'),
        render: streak(0.122, 1, 1.43),
      }),
      time,
    ),
  ];
});
const emitters: Emitter[] = [
  ...parts,
  ...at(
    [0, 0.93, 0],
    part({
      id: 'core',
      phase: 'anticipation',
      anchor: 'target',
      lifetime: 1.11,
      size: 1.43,
      textureSheet: sheet,
      color: swell('#ffffff', '#b9d4ff'),
      render: paint(clip('plasma_ball_s573'), 1, 1.18),
    }),
  ),
  ...at([0, 0.92, 0], aperture('pulse', 'impact', 0, 2.41, 0.45, fade('#eaffff', '#4684d4'))),
  ...stroke('start', 'impact', [0, 0.08, 0], [0, 2.03, 0.03], 0.17, 0.44, fade('#b9f5ff', '#538fcf'), {
    order: 2,
    intensity: 1.33,
  }),
  part({
    id: 'smear',
    phase: 'impact',
    size: 2.04,
    lifetime: 0.94,
    color: fade('#3b566f', '#445573', 0.85),
    render: flat('soft_circle', -2),
  }),
  part({
    id: 'frost',
    phase: 'impact',
    count: 34,
    shape: circle(0.12),
    speed: [0.3, 1.41],
    velocity: [0, 1.08, 0],
    gravity: 1.88,
    size: [0.019, 0.045],
    lifetime: [0.45, 1.01],
    color: fade('#e6fffc', '#3a8bcd'),
    render: glow(1.36),
  }),
];
export default defineEffect({
  id: 'spawn/assemble',
  style: 'realistic',
  taxonomy: { role: 'spawn', attach: ['unit', 'point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 75,
  duration: 1.92,
  phases: phases(['anticipation', 0.76], ['impact', 1.09], ['dissipation', 1.92]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    neutral: {
      pulse: fade('#fff0ca', '#caa676'),
      start: fade('#fffdfa', '#d0b988'),
      core: swell('#ebf8ff', '#f8b568'),
      smear: fade('#736752', '#d4c29f'),
    },
  }),
  emitters,
});
