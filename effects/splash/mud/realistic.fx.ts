// A heavy mud crown collapses into a dark stain. Larger clods bounce once while wet sediment spreads past the edge.
import { cycle16 } from '../../../spec/src/rupture';
import { prop } from '../../../spec/src/skyfall';
import { droplets, pool, ripple } from '../../../spec/src/currents';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, bounce, fade, paint, phases, part, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  pool('wet', 'current_paint', 2.486, 1.747, fade('#693b26', '#39251a'), 0, -3),
  pool('silt', 'pit_silt', 2.658, 1.516, fade('#885639', '#54331d'), 0.119, -2),
  ripple('edge', 2.963, 0.94, 0.079, fade('#c79769', '#976945')),
  ...droplets('mud', 17, 1.503, 2.674, 0.143, 6.912, 1.12, fade('#a56b39', '#4b2b1c'), { streak: 0.041 }),
  part({
    id: 'clods',
    phase: 'impact',
    lifetime: [0.791, 1.307],
    count: 22,
    size: [0.087, 0.238],
    shape: sphere(0.132),
    speed: [0.49, 1.213],
    velocity: [0, 1.979, 0],
    gravity: 5.62,
    collision: { ...bounce, bounce: 0.137 },
    rotation3d: [
      [-91, 89],
      [-135, 126],
      [-69, 71],
    ],
    color: fade('#bb7641', '#74452f'),
    render: prop('basalt', 2, 1.227),
  }),
  ...at(
    [0, 0.23, 0],
    part({
      id: 'crown',
      phase: 'impact',
      lifetime: 0.814,
      size: 1.726,
      color: fade('#ae7844', '#5f3926'),
      textureSheet: cycle16(),
      render: paint(sprite('current_suds'), 1, 1.22),
    }),
  ),
];
export default defineEffect({
  id: 'splash/mud',
  style: 'realistic',
  taxonomy: { role: 'splash', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 86,
  duration: 1.887,
  phases: phases(['impact', 1.057], ['linger', 1.528], ['dissipation', 1.887]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
