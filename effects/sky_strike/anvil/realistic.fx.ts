// A bevelled smith’s anvil drops from the top of the frame, crushes a cold pit into the ground and rattles the surrounding gravel.
import { filings } from '../../../spec/src/voltage';
import { stamp, skirt } from '../../../spec/src/debris';
import { front, shunt } from '../../../spec/src/rupture';
import { plunge, shadeBelow } from '../../../spec/src/skyfall';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, at, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  shadeBelow(2.06, 0.66),
  ...plunge({
    id: 'iron',
    model: 'smith_anvil',
    top: [-0.26, 1.98, 0],
    foot: [-0.114, 0, 0],
    turn: [0, -27, 0],
    size: 1.24,
    lead: 0.66,
    delay: 0,
    flight: 0.552,
    gravity: 9.8,
    hang: 2.54,
  }),
  stamp('pit', 'pit_chipped', 2.21, fade('#92877d', '#635a52'), 2.5),
  stamp('cracks', 'ground_crack_b', 3.42, fade('#625a54', '#3c3735'), 2.02, 0.02, -4),
  front('shock', 3.87, 0.85, swell('#c0b39d', '#7d6f62'), 0.021, true),
  ...shunt('shale', 10, 2.39, 1.42, fade('#afa294', '#756e64')),
  skirt('plume', swell('#ac9f8e', '#928777', 0.58), 0.94, 1.06, 0.97, 0.018),
  ...at([0.26, 0.09, 0.09], filings('flecks', 'impact', 18, 1.38, [0.55, 1.09, 0], 0.66)),
  ...at([-0.32, 0.087, 0.15], filings('slag', 'impact', 17, 1.34, [-0.62, 1.44, 0.023], 0.74), 0.032),
];
export default defineEffect({
  id: 'sky_strike/anvil',
  style: 'realistic',
  taxonomy: { role: 'sky_strike', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 78,
  duration: 3.29,
  phases: phases(['telegraph', 0.66], ['impact', 1.32], ['linger', 2.38], ['dissipation', 3.29]),
  motion: { kind: 'none' },
  defaultElement: 'physical',
  elements: colors('physical'),
  emitters,
  feel: { shake: [{ phase: 'impact', amplitude: 0.068, frequency: 16, seconds: 0.22 }] },
});
