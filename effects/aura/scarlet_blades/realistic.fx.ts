// Seven scarlet knives travel edge-first around a warm iron ring.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...regaliaAura('scarlet_blades', 'reverse', 'iris', 2.55, 21, '#e24436', '#ffd264', 2.146),
];
export default defineEffect({
  id: 'aura/scarlet_blades',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 726,
  duration: 2.55,
  phases: phases(['loop', 2.55]),
  motion: { kind: 'none' },
  defaultElement: 'blood',
  elements: colors('blood'),
  emitters,
});
