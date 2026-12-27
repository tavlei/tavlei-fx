// A layer of sand shears into opposing streams around a sinking central funnel. Rocks tumble into the throat and the rim sheds drifting dust.
import { skirt } from '../../../spec/src/debris';
import { cycle16 } from '../../../spec/src/rupture';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  chips,
  drift,
  swell,
  paint,
  flat,
  taper,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  part({
    id: 'rim',
    phase: 'telegraph',
    size: 3.46,
    lifetime: 0.64,
    color: swell('#877055', '#c7a371'),
    render: flat(sprite('pressure_scour')),
  }),
  part({
    id: 'basin',
    phase: 'impact',
    size: 3.48,
    lifetime: 2.93,
    textureSheet: cycle16(3),
    color: swell('#e3b174', '#b98654'),
    sizeOverLifetime: [
      [0, 0.27],
      [0.26, 1],
      [0.74, 0.97],
      [1, 0.19],
    ],
    render: flat(sprite('shear_pan'), -3, 1.1),
  }),
  part({
    id: 'whirl',
    phase: 'impact',
    size: 1,
    lifetime: 2.61,
    time: 0.13,
    textureSheet: { ...sheet, cycles: 3 },
    color: swell('#deb173', '#aa7d4f', 0.79),
    render: taper(0.153, 1.12, 0.23, sprite('swirl_funnel_foam'), 0, 48),
  }),
  part({
    id: 'well',
    phase: 'impact',
    size: 1.17,
    lifetime: 2.72,
    color: swell('#423222', '#2a2116'),
    render: flat('soft_circle', -1),
  }),
  ...ring(14, (a, i) =>
    at(
      radial(a, 1.19, 0.31),
      part({
        id: 'swallow_' + i,
        phase: 'impact',
        lifetime: 0.89,
        velocity: radial(a + Math.PI, 1.32, -0.304),
        rotation: [-174, 176],
        textureSheet: chips,
        shape: sphere(0.046),
        noise: drift(0.113),
        count: 3,
        size: [0.064, 0.17],
        sizeOverLifetime: [
          [0, 0.52],
          [0.25, 1],
          [0.91, 0.32],
          [1, 0],
        ],
        color: swell('#e7bb7a', '#614034'),
        render: paint(sprite('rock_chips'), 2),
      }),
      i * 0.069,
    ),
  ),
  skirt('dust', swell('#c2a477', '#86603c', 0.55), 0.87, 0.643, 1.71, 0.61),
];
export default defineEffect({
  id: 'aoe/quicksand',
  style: 'realistic',
  taxonomy: { role: 'aoe', attach: ['area', 'point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 77,
  duration: 3.33,
  phases: phases(['telegraph', 0.33], ['impact', 1.33], ['hold', 2.63], ['dissipation', 3.33]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
