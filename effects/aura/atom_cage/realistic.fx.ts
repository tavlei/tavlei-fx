// Three tilted elliptical orbits carry a staggered set of charged particles.
import { regaliaAura } from '../../../spec/src/regalia';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...regaliaAura('atom_cage', 'reverse', 'astral', 3.15, 18, '#397bc4', '#8defff', 2.146),
];
export default defineEffect({
  id: 'aura/atom_cage',
  style: 'realistic',
  taxonomy: { role: 'aura', attach: ['unit', 'caster'], lifecycle: 'loop', intensity: 'defensive', perf: 'pc' },
  seed: 735,
  duration: 3.15,
  phases: phases(['loop', 3.15]),
  motion: { kind: 'none' },
  defaultElement: 'tech',
  elements: colors('tech'),
  emitters,
});
