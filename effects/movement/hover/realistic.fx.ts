// Ventral fans stir up loose grit. Two cones of blue air spread into a low pressure ring beneath the skimmer.
import { prop } from '../../../spec/src/skyfall';
import { inks, nib } from '../../../spec/src/channel';
import { dustRoll, gritKick } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import {
  sphere,
  sprite,
  fade,
  swell,
  solid,
  streak,
  flat,
  taper,
  phases,
  part,
  at,
  ring,
  colors,
} from '../../../spec/src/layers';
const pale = fade('#c6fdff', '#5a9bea'),
  cold = swell('#579bee', '#4550bb');
const emitters: Emitter[] = [
  part({
    id: 'board',
    phase: 'loop',
    lifetime: 2.005,
    rotation3d: [7, -16, -2],
    size: 1.019,
    color: solid('#d4e8ff'),
    render: prop('skimmer', 1, 1.148),
  }),
  ...at(
    [0, -0.921, 0],
    part({
      id: 'shade',
      phase: 'loop',
      lifetime: 2.005,
      size: 1.941,
      color: solid('#273547', 0.741),
      render: flat('soft_circle', -3),
    }),
  ),
  ...[-1, 1].flatMap((s, i) => {
    const foot: Vec3 = [s * 0.503, -0.19, s * 0.133];
    return [
      ...nib('fan_' + i, foot, 0.638, 2.032, cold, { phase: 'loop' }),
      ...at(
        [foot[0], -0.783, foot[2]],
        part({
          id: 'air_' + i,
          phase: 'loop',
          size: 1.08,
          lifetime: 1.984,
          color: cold,
          render: { ...taper(0.341, 0.126, 0.561, sprite('pace_slip'), 0, 24), intensity: 1.332 },
        }),
      ),
      ...dustRoll('lift_' + i, [foot[0], -0.855, foot[2]], [s * 0.531, 0.169, 0.123], 0.916, 1.137, {
        phase: 'loop',
        kind: 'smoke_wisp',
        dye: swell('#a4b5b8', '#8595a1', 0.629),
      }),
      ...dustRoll('liftback_' + i, [foot[0], -0.855, foot[2]], [s * 0.333, 0.24, -0.104], 0.896, 1.126, {
        phase: 'loop',
        kind: 'smoke_wisp',
        time: 0.991,
        dye: swell('#adb8c3', '#829695', 0.604),
      }),
      ...gritKick('chip_' + i, [s * 0.729, -0.811, 0.066], [s * 0.615, 0.634, 0.092], {
        phase: 'loop',
        time: i * 0.691,
        amount: 12,
        speed: 0.562,
      }),
    ];
  }),
  ...ring(3, (a, i) =>
    at(
      [0, -0.846, 0],
      part({
        id: 'pulse_' + i,
        phase: 'loop',
        lifetime: 1.162,
        size: 2.511,
        sizeOverLifetime: [
          [0, 0.234],
          [0.34, 0.632],
          [1, 1.14],
        ],
        color: pale,
        render: flat(sprite('pressure_lip'), -1, 1.292),
      }),
      i * 0.654,
    ),
  ),
  part({
    id: 'stop',
    phase: 'outro',
    count: 13,
    anchor: 'source',
    shape: sphere(0.233),
    velocity: [0, -0.58, 0],
    speed: [0.145, 0.617],
    gravity: 2.27,
    size: [0.022, 0.041],
    lifetime: [0.221, 0.526],
    color: pale,
    render: streak(0.057, 2, 1.26),
  }),
];
export default defineEffect({
  id: 'movement/hover',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 2.987,
  phases: phases(['intro', 0.237], ['loop', 2.237], ['outro', 2.987]),
  motion: { kind: 'none' },
  defaultElement: 'lightning',
  elements: colors('lightning', {
    wind: inks(emitters, {
      fan: swell('#89f4dc', '#398bb4'),
      air: swell('#bfeae4', '#71c6b7', 0.85),
      pulse: fade('#e7fdef', '#9ce6dd'),
      stop: fade('#e8fffc', '#93e2ca'),
    }),
  }),
  emitters,
  rigView: 'elevated',
});
