// A braided trefoil knot tracing a tilted torus with a suspended hexagonal bead.
import { lamplight } from '../../../spec/src/machinery';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#643491',
  fire = '#f3a3fb';
const emitters: Emitter[] = [
  ...eddy('torus_knot', period, ink, fire, 21, 29, 1, 1.12, 0.106, 0.061),
  ...driftRing(period, 24, 0.844, 0.032, 0.577, 0.634, ink, fire, -1, true),
  ...lamplight('centre', [0, 0.031, 0.017], period, 1.134, solid('#fc9bff', 0.8), 0),
];
export default defineEffect({
  id: 'vortex/torus_knot',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.78,
  phases: phases(['intro', 0.3], ['loop', 3.1], ['outro', 3.78]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
