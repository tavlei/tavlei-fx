// A black core circled by a warped tilted accretion disc and a polar arc.
import { lamplight } from '../../../spec/src/machinery';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#392669',
  fire = '#ff92de';
const emitters: Emitter[] = [
  ...eddy('event_horizon', period, ink, fire, 13, 15, 1, 1.064, 0.064, 0),
  ...driftRing(period, 25, 1.15, 0.167, 0.523, 0.248, ink, fire, -1, true),
  ...lamplight('centre', [0, 0.035, 0.017], period, 2.581, solid('#d64cec', 0.833), 0),
];
export default defineEffect({
  id: 'vortex/event_horizon',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.78,
  phases: phases(['intro', 0.3], ['loop', 3.1], ['outro', 3.78]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
