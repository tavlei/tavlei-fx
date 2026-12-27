// A turquoise globe blooms inside two tilted rings. The near and far arcs separate in depth as the blue centre crumbles.
import { haze } from '../../../spec/src/channel';
import { sparkPath, salute, fuse, chrysanthemum, glimmer } from '../../../spec/src/fireworks';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter, Vec3 } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const apex: Vec3 = [0, 1.452, 0];

const emitters: Emitter[] = [
  ...haze('powder', [0, 1.363, -0.38], 3.624, 1.862, {
    phase: 'impact',
    tint: '#372852',
    gain: 0.914,
    order: -3,
    turn: 3.4,
  }),
  ...fuse('climb', [0, 0.026, 0], apex, 0.42),

  ...salute('globe', apex, 0, '#4ce4ff', 1.073),
  ...chrysanthemum('planet', apex, {
    n: 39,
    life: 1.318,
    reach: 0.913,
    turn: 1.76,
    offset: 0.24,
    tint: swell('#9ffeff', '#207bff'),
    opt: { size: 0.081, tail: 0.711, rise: 0.164 },
  }),
  ...ring(38, (a, i) => {
    const r = 1.424 + 0.209 * (i % 2),
      p: Vec3 = [Math.cos(a) * r, 1.433 + 0.442 * Math.cos(a) + 0.399 * Math.sin(a), Math.sin(a) * r * 0.946];
    return [
      ...sparkPath(
        'orbit_' + i,
        apex,
        p,
        0.976,
        i % 2 ? swell('#ffec9f', '#f39124') : swell('#f8b4ff', '#ff59d2'),
        { size: 0.046, tail: 0.212, rise: 0.085 },
      ),
      ...glimmer(
        'bead_' + i,
        p,
        0.91,
        0.84,
        0.243,
        fade(i % 2 ? '#ffe893' : '#ff9ce8', i % 2 ? '#ffc039' : '#ff49d1'),
        3,
        0.024,
      ),
    ];
  }),
  ...glimmer('core', [0, 1.353, 0], 1.144, 0.693, 0.233, swell('#74f5ff', '#6a8df9'), 23, 0.584),
];
export default defineEffect({
  id: 'celebration/ringed_planet',
  style: 'realistic',
  taxonomy: { role: 'celebration', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 90,
  duration: 2.36,
  phases: phases(['anticipation', 0.42], ['impact', 1.513], ['dissipation', 2.36]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
});
