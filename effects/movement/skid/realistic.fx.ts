// Two gritty furrows end in a forward spray of dust, then the loose clods catch up with the feet.
import { imprint, dustRoll, gritKick } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sphere, sprite, chips, bounce, fade, paint, phases, part, at, colors } from '../../../spec/src/layers';
const track = fade('#674834', '#412930', 0.923);
const emitters: Emitter[] = [
  ...[-1, 1].flatMap((s, i) => {
    const z = 0.236 * s;
    const toe: Vec3 = [0.794, 0.125, z];
    return [
      ...Array.from({ length: 5 }, (_, j) =>
        imprint(
          'rut_' + i + '_' + j,
          [-1.073 + j * 0.411, 0.017, z + 0.013 * j * s],
          'scrape',
          0.714,
          track,
          1.367,
          { time: j * 0.083, tilt: s * 2 },
        ),
      ).flat(),
      ...dustRoll('slide_' + i, [-0.771, 0.183, z], [1.95, 0.171, 0.093 * s], 0.983, 0.733, { time: i * 0.054 }),
      ...gritKick('clod_' + i, toe, [0.809, 1.419, 0.249 * s], {
        time: 0.41 + 0.037 * i,
        speed: 1.29,
        amount: 27,
      }),
      ...dustRoll('catch_' + i, toe, [0.661, 0.46, 0.136 * s], 1.331, 0.943, {
        time: 0.397 + i * 0.042,
        kind: 'smoke_plume',
      }),
      ...at(
        toe,
        part({
          id: 'lift_' + i,
          phase: 'release',
          lifetime: [0.438, 0.835],
          count: 7,
          size: [0.139, 0.247],
          color: fade('#966342', '#523b2c', 0.916),
          velocity: [0.678, 1.653, 0.162 * s],
          speed: [0.173, 0.741],
          gravity: 6.47,
          collision: bounce,
          rotation: [0, 355],
          textureSheet: chips,
          shape: sphere(0.074),
          render: paint(sprite('rock_chips'), 1, 1.41),
        }),
      ),
    ];
  }),
];
export default defineEffect({
  id: 'movement/skid',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.829,
  phases: phases(['anticipation', 0.62], ['release', 0.928], ['dissipation', 1.829]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
  rigView: 'elevated',
});
