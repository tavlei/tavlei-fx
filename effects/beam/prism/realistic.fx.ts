// A collimated line strikes a suspended shard and splits into a fan. Each ray flashes in turn at the far plane.
import { aperture } from '../../../spec/src/voltage';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  clip,
  sheet,
  fade,
  swell,
  paint,
  glow,
  streak,
  taper,
  phases,
  part,
  at,
  stroke,
  colors,
} from '../../../spec/src/layers';
const anchor = 'source',
  link = { anchor, aim: true } as const;
const pivot: Vec3 = [0.957, 0, 0];
const spray = ['#6941c1', '#255ec3', '#3595c1', '#259f7e', '#d97832'].flatMap((tint, i) => {
  const tip: Vec3 = [2.29, (i - 2) * 0.493, 0.142 * ((i % 3) - 1)],
    time = 0.039 * i;
  return [
    ...at(
      tip,
      part({
        id: 'caustic_' + i,
        phase: 'hold',
        ...link,
        lifetime: 1.23 - time,
        size: 0.486,
        color: fade('#2d4779', '#1e385e', 0.92),
        render: paint('soft_circle', 0),
      }),
      time,
    ),
    ...stroke('colour_' + i, 'hold', pivot, tip, 0.198, 1.2 - time, fade(tint, tint, 0.96), {
      ...link,
      time,
      order: 0,
    }),
    ...stroke('ray_' + i, 'hold', pivot, tip, 0.035, 1.18 - time, fade('#f7fbff', tint), {
      ...link,
      time,
      order: 1,
      intensity: 1.42,
    }),
    ...[0, 0.31, 0.64, 0.89].flatMap((t, j) =>
      at(
        tip,
        part({
          id: 'hit_' + i + '_' + j,
          phase: 'hold',
          ...link,
          lifetime: 0.32,
          size: 0.43,
          color: fade('#edfdff', tint),
          render: glow(1.47, 2, sprite('contact_burst')),
        }),
        time + t,
      ),
    ),
  ];
});
const emitters: Emitter[] = [
  aperture('foot', 'anticipation', 0, 0.96, 0.42, fade('#e8fcff', '#78bcff'), 'source'),
  ...stroke('body', 'hold', [0, 0, 0], pivot, 0.207, 1.25, fade('#4554a0', '#324e9e'), { ...link, order: 0 }),
  ...stroke('guide', 'hold', [0, 0, 0], pivot, 0.059, 1.31, fade('#ffffff', '#b7f9ff'), {
    ...link,
    order: 2,
    intensity: 1.56,
  }),
  ...at(
    pivot,
    part({
      id: 'shard',
      phase: 'anticipation',
      ...link,
      lifetime: 1.83,
      size: 0.53,
      rotation3d: [27, 15, 36],
      color: swell('#a6d8ec', '#546486', 0.88),
      render: taper(0.35, 0.035, 1.38, { file: 'textures/toon/solid.png' }, 1, 5),
    }),
  ),
  ...at(
    pivot,
    part({
      id: 'refraction',
      phase: 'hold',
      ...link,
      lifetime: 1.39,
      size: 0.68,
      textureSheet: sheet,
      color: swell('#ffffff', '#aec4fa'),
      render: paint(clip('plasma_ball_s571'), 3, 1.28),
    }),
  ),
  ...spray,
  part({
    id: 'scatter',
    phase: 'dissipation',
    anchor: 'target',
    lifetime: [0.24, 0.55],
    size: [0.011, 0.04],
    shape: sphere(0.14),
    speed: [0.24, 1.25],
    velocity: [0.47, 0.23, 0.02],
    gravity: 1.44,
    count: 18,
    color: fade('#efffff', '#4684d7'),
    render: streak(0.12, 3, 1.26),
  }),
];
export default defineEffect({
  id: 'beam/prism',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 75,
  duration: 2.08,
  phases: phases(['anticipation', 0.21], ['hold', 1.51], ['dissipation', 2.08]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    ice: {
      guide: fade('#dffaff', '#5bc9d5'),
      body: fade('#3195ad', '#2a7f95'),
      refraction: swell('#96edff', '#cdfcff'),
      foot: fade('#ddfcff', '#8ae0ff'),
    },
  }),
  emitters,
});
