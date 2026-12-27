// Nested shells of rose, indigo and lemon light expand into a peony. A second ring of white stars breaks inside the first.
import { haze } from '../../../spec/src/channel';
import { salute, fuse, chrysanthemum, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { gradient, fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 1.615, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.48, -0.38], 3.57, 1.893, {
    phase: 'impact',
    tint: '#31365a',
    gain: 0.914,
    order: -3,
    turn: 6.5,
  }),
  ...fuse('climb', [0, 0.026, 0], apex, 0.42),

  ...salute('rose', apex, 0, '#f953b3', 1.26),
  ...chrysanthemum('outer', apex, {
    n: 57,
    life: 1.019,
    reach: 1.414,
    offset: 0.36,
    tint: gradient([0, '#fffbf0', 1], [0.226, '#ff76d9', 1], [0.791, '#ff2664', 1], [1, '#f0007a', 0.062]),
    opt: { rise: 0.247, size: 0.061, tail: 0.337 },
  }),
  ...chrysanthemum('middle', apex, {
    n: 33,
    life: 1.033,
    reach: 0.911,
    offset: 0.246,
    turn: 0.72,
    tint: swell('#af77ff', '#7428fe'),
    opt: { rise: 0.137, size: 0.053, tail: 0.469, time: 0.145 },
  }),
  ...chrysanthemum('fire', apex, {
    n: 21,
    life: 0.726,
    reach: 0.618,
    offset: 0.085,
    turn: 1.77,
    tint: fade('#fffbc7', '#ffa734'),
    opt: { rise: 0.1, size: 0.052, tail: 0.323, time: 0.526 },
  }),
  ...ring(14, (a, i) =>
    glimmer(
      'glint_' + i,
      [0.847 * Math.cos(a), 1.36 + 0.821 * Math.sin(a), 0.143],
      1.01 + i * 0.019,
      0.589,
      0.237,
      swell('#fffbe4', '#fc9bde'),
      4,
      0.175,
    ),
  ),
];
export default defineEffect({
  id: 'celebration/peony_shell',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.391,
  phases: phases(['anticipation', 0.42], ['impact', 1.723], ['dissipation', 2.391]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
