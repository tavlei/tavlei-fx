// An oblique ink splash hits both edges of the picture. Two heavy drips travel toward the bottom while the finer freckles dry in place.
import { cycle16 } from '../../../spec/src/rupture';
import { inks } from '../../../spec/src/channel';
import { vanishCoat } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  gradient,
  fade,
  paint,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 1, 0],
    part({
      id: 'blot',
      phase: 'impact',
      size: 4.087,
      lifetime: 2.19,
      textureSheet: cycle16(),
      color: gradient([0, '#7641a0', 1], [0.334, '#7534a5', 1], [0.768, '#462163', 1], [1, '#321243', 0]),
      sizeOverLifetime: [
        [0, 0.67],
        [0.066, 1.039],
        [0.141, 1],
        [1, 1],
      ],
      render: paint(sprite('lens_ink'), 1, 1.394),
    }),
  ),
  ...at(
    [0.023, 0.982, 0],
    part({
      id: 'rim',
      phase: 'impact',
      size: 4.079,
      lifetime: 2.129,
      textureSheet: cycle16(),
      color: fade('#b9ed41', '#5b7612'),
      sizeOverLifetime: [
        [0, 0.67],
        [0.066, 1.039],
        [0.141, 1],
        [1, 1],
      ],
      render: paint(sprite('lens_ink'), 0, 1.311),
    }),
  ),
  ...ring(15, (a, i) => {
    const p = radial(a, 1.216);
    return at(
      [p[0], 1 + 0.71 * p[2], 0.026],
      part({
        id: 'dots_' + i,
        phase: 'impact',
        lifetime: [0.861, 1.82],
        count: 4,
        shape: sphere(0.224),
        velocity: [0, -0.086, 0],
        size: [0.057, 0.237],
        color: fade('#9959ad', '#483562'),
        render: paint(sprite('current_paint'), 2),
      }),
      0.041 + 0.093 * Math.abs(Math.cos(a)),
    );
  }),
];
export default defineEffect({
  id: 'screen/ink_splat',
  style: 'realistic',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 88,
  duration: 2.364,
  phases: phases(['impact', 0.24], ['hold', 1.484], ['dissipation', 2.364]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison', {
    water: inks(emitters, {
      blot: vanishCoat('#396fce', 0.754),
      rim: fade('#6de6ff', '#438cf4'),
      dots: fade('#3fbee1', '#16638b'),
    }),
  }),
  emitters,
});
