// Six forked ice spears alternate with thin shards along a bright blue spindle.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...regaliaAura('snow_spindle', 'wheel', 'rime', 2.85, 21, '#397bc4', '#8defff', 2.404),
];
export default defineEffect({
  id: 'aura/snow_spindle',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 738,
  duration: 2.85,
  phases: phases(['loop', 2.85]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
