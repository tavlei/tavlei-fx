// Two short puffs meet around a tilted ring of displaced air. A thinner second ring falls away.
import { haze } from '../../../spec/src/channel';
import { dustRoll } from '../../../spec/src/momentum';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sphere, sprite, fade, streak, flat, phases, part, at, ring, colors } from '../../../spec/src/layers';
const mist = fade('#bed3d6', '#7899ae', 0.886);
const emitters: Emitter[] = [
  ...haze('vapor', [0, 0.857, -0.131], 1.811, 0.742, { tint: '#28414c' }),
  ...[-1, 1].flatMap((s, i) =>
    dustRoll('puff_' + i, [s * 0.161, 0.874, 0], [s * 0.612, -0.426, -0.127], 1.043, 0.772, {
      kind: 'smoke_wisp',
      dye: mist,
      time: 0.071 * i,
    }),
  ),
  ...ring(2, (a, i) =>
    at(
      [0, 0.967, 0.022],
      part({
        id: 'hoop_' + i,
        phase: 'release',
        velocity: [0, -0.441 - 0.417 * i, 0],
        size: 2.36 - 0.579 * i,
        lifetime: 0.699,
        sizeOverLifetime: [
          [0, 0.077],
          [0.264, 0.753],
          [1, 1.22],
        ],
        color: mist,
        render: flat(sprite('pressure_lip'), 1, 1.29),
      }),
      i * 0.13,
    ),
  ),
  ...at(
    [0, 0.926, 0],
    part({
      id: 'drops',
      phase: 'release',
      count: 47,
      shape: sphere(0.257),
      velocity: [0, -0.734, 0],
      speed: [0.571, 2.241],
      lifetime: [0.209, 0.572],
      gravity: 1.431,
      size: [0.017, 0.054],
      color: mist,
      render: streak(0.079, 2, 1.373),
    }),
  ),
];
export default defineEffect({
  id: 'movement/double_jump',
  style: 'realistic',
  taxonomy: { role: 'movement', attach: ['unit'], lifecycle: 'one_shot', intensity: 'basic', perf: 'pc' },
  seed: 81,
  duration: 1.146,
  phases: phases(['anticipation', 0.18], ['release', 0.467], ['dissipation', 1.146]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
  rigView: 'elevated',
});
