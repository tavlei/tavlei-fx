// An eight-petal solar flower opens around a narrow intact halo.
import { resonance } from '../../../spec/src/resonance';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...resonance('lotus_eclipse', ['#fffcd9', '#febd3d', '#a55224'], 8, 0.49, -0.476, 0.251, 1.328),
];
export default defineEffect({
  id: 'nova/lotus_eclipse',
  style: 'realistic',
  taxonomy: { role: 'nova', attach: ['point'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 938,
  duration: 1.723,
  phases: phases(['anticipation', 0.251], ['impact', 0.69], ['dissipation', 1.723]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
  rigView: 'elevated',
});
