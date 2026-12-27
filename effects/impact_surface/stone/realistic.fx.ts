// Two different grades of rock shear off a rough crater. Loose gravel skips low while a dense mineral puff catches the light and settles.
import { fracture, stamp, plume, skirt } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sprite,
  bounce,
  fade,
  swell,
  taper,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('scar', 'pit_chipped', 1.73, fade('#9d9c94', '#787a7c'), 2.44),
  stamp('vein', 'ground_crack_b', 1.66, fade('#383f48', '#434850'), 2.1, 0.056, -2),
  plume('dust', 'smoke_billow', swell('#e2e1de', '#adaeb3'), 2.52, 2.25, 0.021, [0.11, 0.26, 0]),
  skirt('heave', fade('#9d9b90', '#686968', 0.78), 0.93, 0.87, 0.93),
  fracture('scree', 31, 1.37, 1.93, [0.041, 0.125], fade('#c5c4be', '#797771')),
  ...ring(6, (a, i) =>
    at(
      radial(a, 0.057, 0.08),
      part({
        id: 'spall_' + i,
        phase: 'impact',
        lifetime: 1.21,
        velocity: radial(a, 0.88 + (i % 3) * 0.28, 2.64 - (i % 3) * 0.344),
        gravity: 8.25,
        collision: bounce,
        size: 0.18 + (i % 3) * 0.042,
        rotation3d: [i * 19, i * 61, i * 37],
        color: fade('#abacb1', '#555759'),
        render: taper(0.54, 0.107, 0.91, sprite('rock_facets'), 2, 5),
      }),
    ),
  ),
];
export default defineEffect({
  id: 'impact_surface/stone',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.52,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.52]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  rigView: 'elevated',
});
