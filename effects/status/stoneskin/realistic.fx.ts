// Staggered granite plates gird the wearer. Pale sand drifts from the joints, and impacts break off whole chunks of the lower course.
import { prop } from '../../../spec/src/skyfall';
import { mantle } from '../../../spec/src/remedies';
import { suit, answer, eject, pulseTone, skin } from '../../../spec/src/conditions';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, sheet, chips, fade, swell, paint, phases, part, colors } from '../../../spec/src/layers';
const period = 2.466;
const emitters: Emitter[] = [
  suit('slag', period, 1.103, [2, -16, 1], '#dfc4a6', 1.177),
  skin('loam', period, 2.379, pulseTone('#564538', '#785433', 0.661, 0.847)),
  ...mantle(
    'dust',
    8,
    1.147,
    1.073,
    0.481,
    [0, -0.22, 0.017],
    swell('#c1a080', '#76604d', 0.614),
    paint(sprite('smoke_plume'), 1),
    { sheet, curl: 0.161 },
  ),
  ...mantle(
    'gravel',
    26,
    0.707,
    0.129,
    0.673,
    [0, -0.245, 0],
    fade('#dbbd9e', '#5e4437'),
    paint(sprite('rock_chips'), 3),
    { sheet: chips, curl: 0.064, scatter: 0.12, gravity: 1.883 },
  ),
  ...answer('contact', [-0.251, 0.227, 0.492], 1.657, 0.427, '#fffcd7', '#ce9a65', 'pit_star', 0.032, 13),
  part({
    id: 'boulders',
    phase: 'proc',
    anchor: 'source',
    count: 16,
    shape: sphere(0.586),
    speed: [0.469, 1.031],
    velocity: [0, 0.513, 0.124],
    gravity: 3.19,
    lifetime: [0.527, 0.863],
    size: [0.086, 0.297],
    rotation3d: [
      [-165, 162],
      [-111, 99],
      [-36, 58],
    ],
    color: fade('#f0d3bb', '#906844'),
    render: prop('basalt', 3, 1.074),
  }),
  eject(
    'fracture',
    0.517,
    10,
    0.869,
    0.967,
    0.866,
    [0, 0.118, 0],
    0.516,
    swell('#d3bb95', '#725b47'),
    paint(sprite('smoke_billow'), 2),
    { sheet },
  ),
];
export default defineEffect({
  id: 'status/stoneskin',
  style: 'realistic',
  taxonomy: { role: 'status', attach: ['unit'], lifecycle: 'compound', intensity: 'basic', perf: 'pc' },
  seed: 84,
  duration: 2.466,
  phases: phases(['loop', 2.466], ['proc', 0.958]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
