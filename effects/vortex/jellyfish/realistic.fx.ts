// A translucent bell of cyan ribbons with scalloped fringe and trailing tendrils.
import { lamplight } from '../../../spec/src/machinery';
import { eddy, driftRing } from '../../../spec/src/eddies';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { solid, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#168896',
  fire = '#ffb3c7';
const emitters: Emitter[] = [
  ...eddy('jellyfish', period, ink, fire, -17, 9, 1, 0.977, 0.114, 0.128),
  ...driftRing(period, 18, 0.843, 0.118, 0.729, 0.581, ink, fire, -1, true),
  ...lamplight('centre', [0, 0.524, 0.017], period, 1.48, solid('#7dfafa', 0.757), 0),
];
export default defineEffect({
  id: 'vortex/jellyfish',
  style: 'realistic',
  taxonomy: { role: 'vortex', attach: ['point', 'caster'], lifecycle: 'loop', intensity: 'damage', perf: 'pc' },
  seed: 101,
  duration: 3.78,
  phases: phases(['intro', 0.3], ['loop', 3.1], ['outro', 3.78]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
