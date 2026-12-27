// A flower crown holds seven raised petals on two enamel hoops.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...relicBeam('lotus_crown', 'briar', 2.75, 9, 48, 0.165, 0.05, '#248741', '#edfc6d')];
export default defineEffect({
  id: 'loot_beam/lotus_crown',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1332,
  duration: 2.75,
  phases: phases(['loop', 2.75]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
