// A brass-tipped standard catches the wind. A rising circle of light and gold dust travel up the shaft as the pennant unfurls.
import { cycle16 } from '../../../spec/src/rupture';
import { inks, nib } from '../../../spec/src/channel';
import { stage, solidify, dais } from '../../../spec/src/summoning';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  fade,
  swell,
  paint,
  glow,
  flat,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...dais(2.156, 2.494, swell('#ffad35', '#9e340f'), 'sign_zone'),
  ...stage('post', 'standard', [-0.447, 0.036, 0.018], 0, 2.521, 1.076, {
    spin: [0, 19, 0],
    hue: solidify('#ffffec', 0.091, 0.852),
    curve: [
      [0, 0.073],
      [0.16, 1.029],
      [0.211, 1],
      [1, 1],
    ],
  }),
  ...at(
    [0.28, 1.504, 0.064],
    part({
      id: 'banner',
      phase: 'anticipation',
      lifetime: 2.156,
      size: 1.579,
      textureSheet: cycle16(3),
      color: solidify('#ff9c69', 0.094, 0.847),
      render: paint(sprite('sign_flag'), 1, 1.47),
    }),
    0.341,
  ),
  ...at(
    [-0.447, 0.064, 0.035],
    part({
      id: 'rise',
      phase: 'anticipation',
      lifetime: 1.232,
      size: 1.991,
      velocity: [0, 1.633, 0],
      color: swell('#ffc948', '#ffeaa2'),
      sizeOverLifetime: [
        [0, 1],
        [0.486, 0.67],
        [1, 0.236],
      ],
      render: flat(sprite('sign_range'), 2, 1.776),
    }),
    0.127,
  ),
  ...at(
    [-0.442, 0.133, 0.093],
    part({
      id: 'wheat',
      phase: 'anticipation',
      lifetime: [0.751, 1.461],
      count: 31,
      size: [0.047, 0.197],
      velocity: [0, 1.148, 0],
      speed: [0.084, 0.389],
      shape: sphere(0.351),
      color: swell('#ffdb91', '#ff771b'),
      render: glow(1.578, 3),
    }),
    0.16,
  ),
  ...nib('summit', [-0.447, 2.241, 0.019], 1.579, 0.723, fade('#fffae7', '#ffbb65'), {
    time: 1.205,
    texture: sprite('spring_glint'),
  }),
];
export default defineEffect({
  id: 'world_ui/checkpoint',
  style: 'realistic',
  taxonomy: { role: 'world_ui', attach: ['point'], lifecycle: 'one_shot', intensity: 'idle', perf: 'pc' },
  seed: 85,
  duration: 2.724,
  phases: phases(['anticipation', 1.423], ['hold', 2.159], ['dissipation', 2.724]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    neutral: inks(emitters, {
      banner: solidify('#eaf1ff', 0.094, 0.847),
      wheat: swell('#fffdfa', '#9dc9ff'),
      rise: swell('#bdedff', '#619de8'),
      support: swell('#aac1f0', '#405181'),
      summit: fade('#fffeee', '#bcdaff'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
