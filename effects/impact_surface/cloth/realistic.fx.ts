// A tensile tear opens across a woven surface. The torn flap peels back as fine lint floats away from the cut.
import { stamp, plume } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  bounce,
  drift,
  fade,
  swell,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('seam', 'pit_thread', 1.71, fade('#858fac', '#4b4756'), 2.16),
  ...at(
    [0.025, 0.08, 0],
    part({
      id: 'flap',
      phase: 'impact',
      size: 0.81,
      lifetime: 1.23,
      rotation3d: [-22, 31, 40],
      velocity: [0.66, 1.23, -0.18],
      gravity: 2.05,
      collision: { ...bounce, bounce: 0.079 },
      noise: drift(0.127),
      color: swell('#cad7f3', '#687b92'),
      render: {
        mode: 'mesh',
        mesh: { procedural: 'quad' },
        texture: sprite('pit_thread'),
        intensity: 1.05,
        order: 2,
        cull: 'none',
        blend: 'alpha',
      },
    }),
  ),
  part({
    id: 'fibre',
    phase: 'impact',
    count: 39,
    shape: sphere(0.087),
    speed: [0.14, 0.62],
    velocity: [0.15, 1.18, 0],
    gravity: 1.74,
    size: [0.011, 0.026],
    lifetime: [0.55, 1.56],
    rotation: [-45, 45],
    noise: drift(0.51, 2.75),
    color: fade('#c5cbdb', '#75889c'),
    render: streak(0.122, 1, 1.03),
  }),
  plume('lint', 'smoke_wisp', swell('#c7cad8', '#96a5b6'), 1.97, 1.81, 0, [0.11, 0.36, 0.03], 0.74),
];
export default defineEffect({
  id: 'impact_surface/cloth',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.28,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.28]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
