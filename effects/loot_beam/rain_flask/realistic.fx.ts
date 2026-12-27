// A pale silver rain flask holds a blue lens and a dark stopper.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...relicBeam('rain_flask', 'tide', 2.85, 9, 41, 0.165, 0.102, '#1874d3', '#a8ffff')];
export default defineEffect({
  id: 'loot_beam/rain_flask',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1326,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
