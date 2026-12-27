// Four thruster nozzles point down and out from a dark crimson exoskeleton.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...regaliaAura('octane_wings', 'breath', 'bolt', 2.55, 16, '#e24436', '#ffd264', 2.49),
];
export default defineEffect({
  id: 'aura/octane_wings',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 721,
  duration: 2.55,
  phases: phases(['loop', 2.55]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
