// Three concentric implosions tightening toward a faceted central stone.
import { lamplight } from '../../../spec/src/machinery';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, phases, colors } from '../../../spec/src/layers';
const period = 2.4,
  ink = '#4d2293',
  fire = '#ef97ff';
const emitters: Emitter[] = [
  ...eddy('singularity', period, ink, fire, -7, 23, 1, 1.023, 0.071, 0.184),
  ...driftRing(period, 19, 0.934, 0.223, 0.633, 0.599, ink, fire, -2, true),
  ...lamplight('centre', [0, 0.161, 0.017], period, 2.128, solid('#d15dff', 0.624), 0),
];
export default defineEffect({
  id: 'vortex/singularity',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.38,
  phases: phases(['intro', 0.3], ['loop', 2.7], ['outro', 3.38]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
