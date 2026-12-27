// A bobbin winding braided threads between a pair of diamond collars.
import { lamplight } from '../../../spec/src/machinery';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, phases, colors } from '../../../spec/src/layers';
const period = 2.2,
  ink = '#813489',
  fire = '#ffbd6e';
const emitters: Emitter[] = [
  ...eddy('spool', period, ink, fire, 21, 14, -1, 1.046, 0.092, 0.053),
  ...driftRing(period, 13, 0.944, 0.147, 0.877, 0.802, ink, fire, -2, true),
  ...lamplight('centre', [0, 0.1, 0.017], period, 1.012, solid(fire, 0.671), 0),
];
export default defineEffect({
  id: 'vortex/spool',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.18,
  phases: phases(['intro', 0.3], ['loop', 2.5], ['outro', 3.18]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
