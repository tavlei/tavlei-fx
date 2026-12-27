// An oblique salvo enters a broken perimeter of burning fuel. Each of the five fireballs ignites its own patch after landing.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  circle,
  sprite,
  clip,
  sheet,
  drift,
  gradient,
  fade,
  swell,
  paint,
  streak,
  flat,
  phases,
  part,
  at,
  radial,
  ring,
  colors,
} from '../../../spec/src/layers';
const ash = fade('#fff5b6', '#b63d0d');
const drops = ring(5, (a, i) => {
  const land = radial(a, [0.18, 0.75, 0.86, 0.65, 0.55][i]!);
  const start: Vec3 = [land[0] - 0.48, 2.04, land[2] - 0.18];
  const t = i * 0.163;
  return [
    ...at(
      start,
      part({
        id: 'stone_' + i,
        phase: 'impact',
        lifetime: 0.35,
        size: 0.19,
        velocity: [1.45, -5.98, 0.54],
        color: fade('#fff5a8', '#ff6b1b'),
        render: streak(0.108, 2, 1.7),
      }),
      t,
    ),
    ...at(
      land,
      part({
        id: 'burst_' + i,
        phase: 'impact',
        lifetime: 0.8,
        size: 1.14,
        textureSheet: sheet,
        velocity: [0.02, 0.9, 0.04],
        rotation: [-18, 18],
        color: fade('#ffdc85', '#ff5220'),
        render: paint(sprite('fireball_burst'), 1, 1.7),
      }),
      t + 0.33,
    ),
    ...at(
      land,
      part({
        id: 'scatter_' + i,
        phase: 'impact',
        count: 11,
        size: [0.02, 0.04],
        lifetime: [0.27, 0.49],
        shape: sphere(0.07),
        speed: [0.8, 1.65],
        velocity: [0, 1.37, 0],
        gravity: 5.6,
        color: ash,
        render: streak(0.06, 2, 1.35),
      }),
      t + 0.33,
    ),
    ...at(
      land,
      part({
        id: 'soot_' + i,
        phase: 'impact',
        lifetime: 1.33,
        size: [1.04, 1.42],
        textureSheet: sheet,
        velocity: [0.27, 0.84, -0.07],
        color: swell('#895130', '#514540'),
        render: paint(sprite('smoke_plume'), -1),
      }),
      t + 0.35,
    ),
  ];
});
const rim = ring(15, (a, i) =>
  at(
    radial(a, 1.03 + 0.056 * (i % 4), 0.31),
    part({
      id: 'fire_' + i,
      phase: 'anticipation',
      anchor: 'target',
      lifetime: 1.66 + 0.16 * (i % 3),
      size: 0.84 + 0.11 * (i % 4),
      textureSheet: { ...sheet, mode: 'fps', fps: 28.981, startFrame: [0, 63] },
      rotation: [-18, 18],
      velocity: [0.12, 0.21, 0],
      color: gradient([0, '#ffffff', 0.34], [0.18, '#ffffff', 1], [0.62, '#ffffff', 0.92], [1, '#ffffff', 0]),
      render: paint(clip('fire_torch_a_s702'), 0, 1.17),
    }),
    0.019 * i,
  ),
);
const emitters: Emitter[] = [
  ...rim,
  ...drops,
  part({
    id: 'char',
    phase: 'anticipation',
    anchor: 'target',
    lifetime: 3.08,
    size: 2.64,
    color: swell('#4b271a', '#291e19', 0.88),
    render: flat(sprite('zone_mine_scorch'), -2),
  }),
  part({
    id: 'embers',
    phase: 'impact',
    rate: 51,
    count: 17,
    lifetime: [0.48, 1.29],
    size: [0.014, 0.043],
    velocity: [0.18, 1.31, 0.07],
    noise: drift(0.38),
    shape: circle(1.05),
    color: ash,
    render: streak(0.046, 2, 1.7),
  }),
];
export default defineEffect({
  id: 'aoe/firestorm',
  style: 'realistic',
  taxonomy: {
    role: 'aoe',
    attach: ['area', 'point'],
    lifecycle: 'one_shot',
    intensity: 'game_changer',
    perf: 'pc',
  },
  seed: 67,
  duration: 3.1,
  phases: phases(['anticipation', 0.47], ['impact', 1.52], ['hold', 1.94], ['linger', 2.56], ['dissipation', 3.1]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire'),
  emitters,
  rigView: 'elevated',
  lights: [
    {
      id: 'furnace',
      anchor: 'target',
      phase: 'impact',
      color: '#ffa348',
      intensity: [
        [0, 0.15],
        [0.32, 1],
        [0.45, 0.54],
        [0.69, 0.94],
        [1, 0.25],
      ],
      range: 2.7,
    },
  ],
  feel: { shake: [{ phase: 'impact', amplitude: 0.023, frequency: 14, seconds: 0.79 }] },
});
