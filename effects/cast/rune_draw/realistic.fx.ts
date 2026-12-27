// Trace the six points of a ward in mid-air. A scored circle ignites only when the pen closes its last stroke.
import { inks, nib, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  sprite,
  drift,
  fade,
  swell,
  paint,
  glow,
  streak,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';
const points: Vec3[] = [
  [0, 2.46, 0],
  [0.714, 1.61, 0.03],
  [0.024, 0.466, -0.012],
  [-0.714, 1.61, 0],
  [0, 2.46, 0],
  [0, 1.31, 0.03],
  [0.68, 0.91, 0],
  [0, 0.466, 0],
  [-0.68, 0.91, 0.032],
  [0, 1.31, 0.03],
  [-0.65, 1.61, 0.024],
  [0.714, 1.61, 0.03],
];
const fire = fade('#fff1a6', '#ff6609'),
  burn = swell('#ffaa32', '#ff3805', 0.91);
const emitters: Emitter[] = [
  ...haze('flame', [0, 1.41, -0.049], 3.286, 1.814, { time: 0.196, tint: '#62343d', gain: 0.925 }),
  ...inscription('incise', points, 0.042, 1.055, 1.34, fire, { intensity: 1.51 }),
  ...inscription('burn', points, 0.121, 1.055, 1.42, burn, {
    texture: sprite('scribe_fiber'),
    intensity: 1.35,
    order: 1,
  }),
  ...points
    .slice(0, -1)
    .flatMap(([x, y, z], i) =>
      at(
        [x, y, z],
        part({
          id: 'salt_' + i,
          phase: 'anticipation',
          shape: sphere(0.057),
          speed: [0.14, 0.59],
          velocity: [0.06, 0.17, 0],
          gravity: 1.82,
          count: 7,
          size: [0.013, 0.044],
          lifetime: [0.29, 0.57],
          color: fire,
          render: streak(0.087, 4, 1.44),
        }),
        i * 0.096,
      ),
    ),
  ...at(
    [0, 1.43, -0.057],
    part({
      id: 'cast_iron',
      phase: 'release',
      size: 2.91,
      lifetime: 0.953,
      color: fade('#5a2420', '#351b27', 0.985),
      render: paint(sprite('scribe_circle'), -1),
    }),
  ),
  ...nib('seal', [0, 1.43, 0.07], 2.585, 0.887, fire, { phase: 'release', texture: sprite('scribe_circle') }),
  ...nib('spark', [0, 1.49, 0.101], 2.275, 0.377, fire, { phase: 'release' }),
  ...at(
    [0, 1.44, -0.04],
    part({ id: 'wash', phase: 'anticipation', size: 2.39, lifetime: 1.487, color: burn, render: glow(0.48, -1) }),
    0.23,
  ),
  ...at(
    [0, 1.41, 0],
    part({
      id: 'drop',
      phase: 'release',
      shape: circle(0.893),
      speed: [0.052, 0.323],
      count: 78,
      size: [0.015, 0.054],
      velocity: [0, 0.332, 0.09],
      noise: drift(0.61, 3.1),
      lifetime: [0.315, 0.71],
      color: fire,
      render: glow(1.34, 3),
    }),
  ),
];
export default defineEffect({
  id: 'cast/rune_draw',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 2.12,
  phases: phases(['anticipation', 1.15], ['release', 1.47], ['dissipation', 2.12]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    ice: inks(emitters, {
      incise: fade('#f3ffff', '#3ab7ff'),
      burn: swell('#54c1ff', '#473aff'),
      salt: fade('#cefaff', '#459fff'),
      seal: fade('#dbfaff', '#1a80ed'),
      spark: fade('#fff6fe', '#6cf5ff'),
      wash: swell('#36c4ff', '#554de4', 0.8),
      drop: fade('#effffe', '#61d2ff'),
    }),
  }),
  emitters,
});
