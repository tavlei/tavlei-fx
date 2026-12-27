// A braided stream snakes from hand to target. The two strands snap shut with a jet and a shower of salt.
import { cel, bloom, bands, pop, implode, ink } from '../../../spec/src/cels';
import { spray, foamRing } from '../../../spec/src/water';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { paint, phases, part, stable, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  cel({
    id: 'gather',
    phase: 'anticipation',
    map: 'tide_lace',
    frames: 24,
    size: 0.717,
    lifetime: 0.34,
    sizeOverLifetime: implode,
  }),
  ...[-1, 1].flatMap((s) =>
    Array.from({ length: 28 }, (_, i) =>
      part({
        id: 'wave_' + (s + 1) + '_' + i,
        phase: 'travel',
        time: 0.021 * i,
        size: 0.213,
        lifetime: 0.529,
        velocity: [0, stable(s * 1.59 * Math.sin(i * 0.357)), s * 0.191],
        sizeOverLifetime: implode,
        color: bands([0, s === 1 ? '#47d9d4' : '#196ebc'], [0.63, s === 1 ? '#bffff5' : '#499ce1']),
        render: paint('disc', 1),
      }),
    ),
  ),
  part({
    id: 'spine',
    phase: 'travel',
    rate: 41,
    lifetime: 0.225,
    size: 0.144,
    color: ink('#f1ffdf'),
    sizeOverLifetime: implode,
    render: paint('disc', 2),
  }),
  cel({
    id: 'snap',
    phase: 'impact',
    map: 'tide_wash',
    size: 1.531,
    lifetime: 0.514,
    sizeOverLifetime: pop,
    order: 1,
  }),
  cel({
    id: 'curl',
    phase: 'travel',
    map: 'tide_crest',
    lifetime: 0.595,
    size: 0.91,
    space: 'local',
    sizeOverLifetime: bloom,
    order: 3,
  }),
  spray({ id: 'jet', phase: 'impact', height: 0.876, count: 27, size: 0.183, lifetime: 0.856, speed: 1.009 }),
  foamRing({ id: 'ripple', phase: 'impact', size: 1.632, lifetime: 0.851 }),
];
export default defineEffect({
  id: 'chain/water_whip',
  style: 'toon',
  taxonomy: { role: 'chain', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 72,
  duration: 1.738,
  phases: phases(['anticipation', 0.21], ['travel', 0.819], ['impact', 1.15], ['dissipation', 1.738]),
  motion: { kind: 'straight' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
