// A cluster of three small brass cartridges seated in an olive square case. Pinpoint glints travel across the rim and the proc scatters hot brass.
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  fade,
  swell,
  solid,
  glow,
  streak,
  taper,
  phases,
  part,
  at,
  stroke,
  colors,
} from '../../../spec/src/layers';
const casePart = (id: string, pos: Vec3, bottom: number, top: number, h: number, color: string, segments = 16) =>
  at(
    pos,
    part({
      id,
      phase: 'loop',
      size: 1,
      lifetime: 2.4,
      rotation3d: [0, segments === 4 ? 45 : 0, 0],
      color: solid(color),
      render: taper(bottom, top, h, sprite('rock_facets'), 0, segments),
    }),
  );
const cartridges = [-0.205, 0, 0.205].flatMap((x, i) => {
  const lift = i === 1 ? 0.123 : 0;
  return [
    ...casePart('shell_' + i, [x, 0.07, 0], 0.092, 0.092, 0.36 + lift, '#e2ae5a'),
    ...casePart('neck_' + i, [x, 0.43 + lift, 0], 0.095, 0.068, 0.06, '#9c723d'),
    ...casePart('cap_' + i, [x, 0.49 + lift, 0], 0.071, 0.012, 0.14, '#c77c42'),
    ...at(
      [x, 0.43 + lift, 0.076],
      part({
        id: 'gleam_' + i,
        phase: 'loop',
        lifetime: 0.31,
        size: 0.2,
        color: swell('#ffffcc', '#feca51'),
        render: glow(1.7, 2, sprite('contact_burst')),
      }),
      0.41 + i * 0.23,
    ),
  ];
});
const emitters: Emitter[] = [
  ...casePart('base', [0, -0.29, 0], 0.527, 0.527, 0.079, '#3e3725', 4),
  ...casePart('tin', [0, -0.21, 0], 0.501, 0.501, 0.369, '#758053', 4),
  ...casePart('rim', [0, 0.156, 0], 0.534, 0.534, 0.045, '#b9b079', 4),
  ...cartridges,
  ...stroke('mark', 'loop', [-0.14, -0.035, 0.365], [0.14, -0.035, 0.365], 0.077, 2.4, solid('#d8c689'), {
    anchor: 'source',
    order: 1,
  }),
  part({
    id: 'idle_glow',
    phase: 'loop',
    lifetime: 2.4,
    size: 1.36,
    sizeOverLifetime: [
      [0, 0.84],
      [0.42, 1.18],
      [0.81, 0.91],
      [1, 0.84],
    ],
    color: solid('#ffae53', 0.19),
    render: glow(1, -1),
  }),
  part({
    id: 'pickup',
    phase: 'proc',
    anchor: 'source',
    lifetime: 0.27,
    size: 0.71,
    color: fade('#ffedb1', '#ffb444'),
    render: glow(1.65, 2, sprite('contact_burst')),
  }),
  part({
    id: 'brass',
    phase: 'proc',
    anchor: 'source',
    count: 23,
    size: [0.023, 0.065],
    lifetime: [0.39, 0.88],
    speed: [0.48, 1.38],
    shape: sphere(0.18),
    velocity: [0, 1.55, 0],
    gravity: 3.4,
    color: fade('#ffdd8a', '#bc652e'),
    render: streak(0.059, 1, 1.15),
  }),
];
export default defineEffect({
  id: 'pickup/ammo',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 67,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 1.16]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
});
