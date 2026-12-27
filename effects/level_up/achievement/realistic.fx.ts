// A folded gold star punches through a burst of long rays. Small flecks of hot metal rain down after the flash.
import { thread, inks, nib, haze } from '../../../spec/src/channel';
import { reward, rays, foil } from '../../../spec/src/rewards';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { sprite, gradient, fade, glow, phases, part, at, colors } from '../../../spec/src/layers';
const prize: Vec3 = [0, 1.37, 0.027],
  birth = fade('#feeea9', '#ff8518');
const emitters: Emitter[] = [
  ...nib('tell', prize, 1.097, 0.629, birth, { texture: sprite('scribe_crescent') }),
  ...haze('haze', prize, 2.829, 2.019, { time: 0.147, tint: '#523442', gain: 0.843 }),
  ...at(
    prize,
    part({
      id: 'medal',
      phase: 'release',
      size: 1.294,
      lifetime: 1.723,
      sizeOverLifetime: [
        [0, 0.02],
        [0.16, 1.06],
        [0.287, 0.952],
        [0.76, 0.974],
        [1, 0.439],
      ],
      color: gradient([0, '#ffffff', 0.84], [0.26, '#fff6d8', 1], [0.808, '#ffe9b9', 1], [1, '#ffa576', 0]),
      rotation3d: [-4, -14, -4],
      velocity: [0, 0.23, 0],
      gravity: 0.26,
      render: reward('merit_star', 2),
    }),
  ),
  ...rays('sun', 'release', prize, 17, 1.626, 0.167, 0.786, birth, 0.015, 0.025),
  ...at(
    prize,
    part({
      id: 'ring',
      phase: 'release',
      size: 2.619,
      lifetime: 0.821,
      sizeOverLifetime: [
        [0, 0.217],
        [0.34, 0.813],
        [1, 1.209],
      ],
      color: birth,
      render: glow(1.46, 3, sprite('pressure_lip')),
    }),
  ),
  ...foil('glints', 'release', [0, 1.617, 0], 1.009, 0.246, 1.681, 62, birth, 0.147),
  ...thread('stroke', [-0.856, 1.504, 0.241], [0.887, 1.593, 0.241], 0.139, 0.39, birth, {
    phase: 'release',
    time: 0.51,
    stretch: 0.074,
    intensity: 1.731,
  }),
];
export default defineEffect({
  id: 'level_up/achievement',
  style: 'realistic',
  taxonomy: { role: 'level_up', attach: ['unit'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 80,
  duration: 2.37,
  phases: phases(['anticipation', 0.423], ['release', 1.375], ['dissipation', 2.37]),
  motion: { kind: 'none' },
  defaultElement: 'fire',
  elements: colors('fire', {
    neutral: inks(emitters, {
      tell: fade('#fffaea', '#deb87b'),
      sun: fade('#fffbde', '#dbab74'),
      ring: fade('#fff4cc', '#dc9d4f'),
      glints: fade('#fffff1', '#fcdc85'),
      stroke: fade('#ffffff', '#ecb360'),
    }),
  }),
  emitters,
});
