// An impact to the upper right throws a flash across the glass. A set of hairline fractures remains, with small slivers sliding down from the wound.
import { inks } from '../../../spec/src/channel';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  chips,
  gradient,
  fade,
  swell,
  paint,
  glow,
  phases,
  part,
  at,
  colors,
} from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...at(
    [0, 0.996, 0],
    part({
      id: 'shadow',
      phase: 'impact',
      size: 3.984,
      lifetime: 1.413,
      color: fade('#141623', '#38212a'),
      render: paint(sprite('lens_fracture'), -1),
    }),
  ),
  ...at(
    [-0.013, 1.017, 0],
    part({
      id: 'breaks',
      phase: 'impact',
      size: 3.978,
      lifetime: 1.453,
      color: gradient([0, '#fff1da', 1], [0.101, '#efebdd', 1], [0.743, '#c4beaf', 0.878], [1, '#958d8f', 0]),
      render: paint(sprite('lens_fracture'), 1, 1.408),
    }),
  ),
  ...at(
    [1.051, 1.791, 0.013],
    part({
      id: 'star',
      phase: 'impact',
      size: 1.268,
      lifetime: 0.44,
      color: fade('#fffcd2', '#d6987d'),
      sizeOverLifetime: [
        [0, 0.116],
        [0.196, 0.966],
        [0.418, 0.907],
        [1, 1.116],
      ],
      render: glow(1.626, 3, sprite('sky_sparkle')),
    }),
  ),
  ...at(
    [1.051, 1.791, 0.019],
    part({
      id: 'chips',
      phase: 'impact',
      lifetime: [0.483, 1.167],
      velocity: [-0.328, 0.083, 0.065],
      gravity: 2.871,
      size: [0.041, 0.163],
      textureSheet: chips,
      count: 33,
      shape: sphere(0.148),
      speed: [0.181, 0.823],
      rotation: [-168, 178],
      color: fade('#e6eff1', '#6b7989'),
      render: paint(sprite('facet_chips'), 3, 1.24),
    }),
    0.062,
  ),
  ...at(
    [1.047, 1.817, 0],
    part({
      id: 'dust',
      phase: 'impact',
      lifetime: 0.7,
      count: 6,
      size: [0.471, 0.981],
      shape: sphere(0.14),
      speed: [0.08, 0.183],
      textureSheet: sheet,
      color: swell('#bfa58b', '#7d7464', 0.792),
      render: paint(sprite('smoke_billow'), 0),
    }),
  ),
  ...at(
    [1.033, 1.804, 0.028],
    part({
      id: 'web',
      phase: 'impact',
      lifetime: 1.002,
      size: 0.948,
      color: fade('#fbf4dd', '#c6b9b5'),
      render: paint(sprite('pit_star'), 0, 1.186),
    }),
  ),
];
export default defineEffect({
  id: 'screen/cracks',
  style: 'realistic',
  taxonomy: { role: 'screen', attach: ['screen'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 88,
  duration: 1.579,
  phases: phases(['impact', 0.278], ['hold', 0.94], ['dissipation', 1.579]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical', {
    ice: inks(emitters, {
      breaks: fade('#d5fdff', '#68e9ff'),
      star: fade('#fbffff', '#61ccf4'),
      chips: fade('#ecffff', '#4281bd'),
      dust: swell('#8cbeed', '#579fa6', 0.86),
      web: fade('#dcffff', '#79bfef'),
    }),
  }),
  emitters,
});
