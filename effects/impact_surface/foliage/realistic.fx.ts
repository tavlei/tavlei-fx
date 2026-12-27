// A strike cuts through a spray of leaves. Torn edges tumble and flutter after the heavier twigs and a cloud of pollen have fallen.
import { fracture, stamp, plume } from '../../../spec/src/debris';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  sprite,
  sheet,
  drift,
  fade,
  swell,
  paint,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  stamp('damp', 'pit_silt', 1.07, fade('#54734a', '#395037', 0.73), 1.84),
  fracture('twigs', 7, 1.85, 1.58, [0.089, 0.215], fade('#b3a05d', '#745431'), 'spall_chips'),
  plume('pollen', 'dust_kick', swell('#bdcc7b', '#81945e'), 2.31, 1.49, 0.013, [-0.11, 0.22, 0.03], 0.82),
  ...['a', 'b'].map((k, i) =>
    part({
      id: 'leaf_' + k,
      phase: 'impact',
      count: 9,
      time: 0.047 * i,
      size: [0.15, 0.303],
      shape: circle(0.117),
      speed: [0.19, 0.69],
      velocity: [i ? 0.25 : -0.18, 1.82 + 0.48 * i, 0.09],
      gravity: 2.33 + i * 0.22,
      lifetime: [1.19, 1.94],
      noise: drift(0.41, 1.89),
      textureSheet: { ...sheet, cycles: 2, startFrame: [0, 63] },
      rotation: [-166, 166],
      color: fade(i ? '#abcb54' : '#75ab57', i ? '#779444' : '#3d7146'),
      render: paint(sprite('leaf_tumble_' + k), 1, 1.15),
    }),
  ),
  ...at(
    [0, 0.19, 0],
    part({
      id: 'chaff',
      phase: 'impact',
      count: 19,
      size: [0.033, 0.091],
      shape: sphere(0.16),
      speed: [0.22, 0.71],
      velocity: [0.083, 1.05, 0],
      gravity: 1.25,
      lifetime: [1.06, 1.85],
      noise: drift(0.39),
      rotation: [-156, 156],
      color: fade('#aec277', '#49734e'),
      render: paint(sprite('leaf_torn'), 0, 1.13),
    }),
  ),
];
export default defineEffect({
  id: 'impact_surface/foliage',
  style: 'realistic',
  taxonomy: { role: 'impact_surface', attach: ['point'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 76,
  duration: 2.61,
  phases: phases(['impact', 0.72], ['linger', 1.34], ['dissipation', 2.61]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
  rigView: 'elevated',
});
