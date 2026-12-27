// Paired triangles collide in a six-sided crown of violet glass.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('meteor_glass', ['#fff3fe', '#d58cff', '#7a42bd'], 6, 1.04, -0.31, 0.297, 1.06),
];
export default defineEffect({
  id: 'nova/meteor_glass',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 934,
  duration: 1.501,
  phases: phases(['anticipation', 0.297], ['impact', 0.736], ['dissipation', 1.501]),
  motion: { kind: 'none' },
  defaultElement: 'crystal',
  elements: colors('crystal'),
  emitters,
  rigView: 'elevated',
});
