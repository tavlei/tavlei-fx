// A fan of gilded flight feathers breathes behind the shoulders.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [...regaliaAura('seraph_fan', 'sway', 'pinion', 2.55, 11, '#6735ce', '#ffed9d', 2.06)];
export default defineEffect({
  id: 'aura/seraph_fan',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 716,
  duration: 2.55,
  phases: phases(['loop', 2.55]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy'),
  emitters,
});
