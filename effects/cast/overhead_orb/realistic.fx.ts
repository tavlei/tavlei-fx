// Two streams arc up from the palms to a pulsing, layered globe. On release the sphere vents through a bright equator.
import { thread, inks, nib, inscription, haze } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3, Curve } from '../../../spec/src/fxir';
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
const focus: Vec3 = [0, 1.87, 0],
  spark = fade('#fffac7', '#ff7912'),
  flame = swell('#ff9b17', '#ff3709');
const breathe: Curve = [
  [0, 0.07],
  [0.26, 0.59],
  [0.33, 0.48],
  [0.61, 0.91],
  [0.71, 0.819],
  [0.85, 1.09],
  [1, 0],
];
const emitters: Emitter[] = [
  ...haze('atmosphere', focus, 2.081, 1.589, { gain: 0.807, time: 0.391, tint: '#462e39' }),
  ...haze('left', [-0.699, 0.77, 0], 0.813, 1.25),
  ...haze('right', [0.699, 0.77, 0], 0.813, 1.25),
  ...[-1, 1].flatMap((side, j) => {
    const palm: Vec3 = [0.739 * side, 0.717, 0.044];
    const path = Array.from({ length: 13 }, (_, i) => {
      const u = i / 12;
      return [side * 0.739 * (1 - u) ** 0.72, 0.717 + 1.16 * u, -0.27 * Math.sin(u * 3.14)] as Vec3;
    });
    return [
      ...nib('palm_' + j, palm, 0.819, 1.32, spark),
      ...inscription('plasma_' + j, path, 0.074, 0.71, 0.91, spark, {
        texture: sprite('scribe_fiber'),
        taper: 0.38,
      }),
      ...Array.from({ length: 7 }, (_, i) =>
        thread('pour_' + j + '_' + i, palm, focus, 0.047, 0.57, spark, {
          time: 0.122 * i,
          spread: 0.119,
          count: 7,
          stretch: 0.128,
          rise: 0.216,
          wander: 0.32,
        }),
      ).flat(),
    ];
  }),
  ...at(
    focus,
    part({
      id: 'heart',
      phase: 'anticipation',
      size: 1.51,
      lifetime: 1.615,
      color: flame,
      sizeOverLifetime: breathe,
      render: glow(1.34, 2),
    }),
  ),
  ...at(
    focus,
    part({
      id: 'rim',
      phase: 'anticipation',
      size: 1.16,
      lifetime: 1.61,
      color: spark,
      sizeOverLifetime: breathe,
      render: glow(1.85, 4, sprite('scribe_crescent')),
    }),
  ),
  ...at(
    focus,
    part({
      id: 'crust',
      phase: 'anticipation',
      size: 0.92,
      lifetime: 1.63,
      color: flame,
      sizeOverLifetime: breathe,
      render: paint(sprite('scribe_globe'), 3, 1.67),
    }),
  ),
  ...at(
    focus,
    part({
      id: 'pole',
      phase: 'anticipation',
      count: 57,
      size: [0.021, 0.066],
      shape: sphere(0.49),
      speed: [0.058, 0.372],
      lifetime: [0.43, 1.113],
      noise: drift(0.34, 4.2),
      color: spark,
      render: glow(1.61, 5),
    }),
    0.489,
  ),
  ...nib('line', focus, 2.62, 0.441, spark, { phase: 'release', intensity: 2.21 }),
  ...at(
    focus,
    part({
      id: 'vent',
      phase: 'release',
      count: 63,
      size: [0.013, 0.04],
      shape: circle(0.213),
      speed: [0.76, 2.55],
      gravity: 4.1,
      lifetime: [0.21, 0.561],
      color: spark,
      render: streak(0.064, 4, 1.6),
    }),
  ),
];
export default defineEffect({
  id: 'cast/overhead_orb',
  style: 'realistic',
  taxonomy: { role: 'cast', attach: ['caster'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 79,
  duration: 2.063,
  phases: phases(['anticipation', 1.36], ['release', 1.59], ['dissipation', 2.063]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors(
    'fire',
    Object.fromEntries(
      [
        ['lightning', '#eceeff', '#8377ff', '#7b8aff', '#4e28fa'],
        ['water', '#c0fffc', '#1bb7ff', '#3cffff', '#0785ce'],
      ].map(([el, a, b, c, d]) => {
        const white = fade(a!, b!),
          glowBand = swell(c!, d!);
        return [
          el!,
          inks(emitters, {
            palm: white,
            plasma: white,
            pour: white,
            heart: glowBand,
            rim: white,
            crust: glowBand,
            pole: white,
            line: white,
            vent: white,
          }),
        ];
      }),
    ),
  ),
  emitters,
});
