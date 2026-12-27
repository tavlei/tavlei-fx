// A red apple bobs gently beneath a drifting curl of steam. Collecting it scatters crumbs and the last green leaf.
import { nib, haze } from '../../../spec/src/channel';
import { floatItem, pickupLight } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  sheet,
  chips,
  bounce,
  drift,
  gradient,
  fade,
  swell,
  paint,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const ringlight = gradient([0, '#ddb580', 0.68], [0.52, '#ffeab5', 1], [1, '#ddb580', 0.68]);
const crumbs = fade('#ffe4b2', '#bd6340');
const emitters: Emitter[] = [
  ...floatItem('pippin', 1.41, 2.4, { tilt: [6, 2, -16], bob: 0.156 }),
  ...pickupLight(2.4, 1.672, ringlight),
  ...haze('orchard', [0, 0.058, -0.054], 1.949, 2.447, { phase: 'loop', tint: '#49312a' }),
  ...ring(3, (a, i) =>
    at(
      [0.019, 0.631, -0.229],
      part({
        id: 'steam_' + i,
        phase: 'loop',
        size: [0.46, 0.71],
        lifetime: 1.267,
        velocity: [0.104, 0.668, 0.02],
        noise: drift(0.247, 2.089),
        rotation: [-37, 29],
        textureSheet: sheet,
        color: swell('#ffd8be', '#c6b6ae', 0.68),
        render: paint(sprite('smoke_wisp'), 0),
      }),
      i * 0.796,
    ),
  ),
  ...nib('lick', [-0.311, 0.321, 0.419], 0.391, 0.647, crumbs, {
    phase: 'loop',
    texture: sprite('pit_star'),
    time: 0.211,
  }),
  part({
    id: 'crumbs',
    phase: 'proc',
    anchor: 'source',
    count: 41,
    shape: sphere(0.209),
    velocity: [0.03, 0.885, 0],
    speed: [0.48, 1.759],
    gravity: 5.48,
    collision: bounce,
    lifetime: [0.46, 0.976],
    size: [0.046, 0.139],
    rotation: [0, 360],
    textureSheet: chips,
    color: crumbs,
    render: paint(sprite('facet_chips'), 3, 1.45),
  }),
  ...at(
    [-0.216, 0.426, 0.039],
    part({
      id: 'leaf',
      phase: 'proc',
      anchor: 'source',
      size: 0.516,
      rotation: 29,
      lifetime: 0.969,
      velocity: [-0.84, 0.862, 0.01],
      gravity: 2.123,
      noise: drift(0.331),
      color: fade('#addb65', '#679e34'),
      render: paint(sprite('leaf_torn'), 3, 1.38),
    }),
  ),
];
export default defineEffect({
  id: 'pickup/food',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 80,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 1.06]),
  motion: { kind: 'none' },
  defaultElement: 'neutral',
  elements: colors('neutral'),
  emitters,
});
