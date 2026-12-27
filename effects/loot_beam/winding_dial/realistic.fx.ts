// A luminous clock face hangs from a small winding handle.
import { relicBeam } from '../../../spec/src/treasury';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...relicBeam('winding_dial', 'cogs', 2.95, 9, 27, 0.199, 0.102, '#bb5c2b', '#76f5de'),
];
export default defineEffect({
  id: 'loot_beam/winding_dial',
  style: 'realistic',
  taxonomy: { role: 'loot_beam', attach: ['point'], lifecycle: 'loop', intensity: 'basic', perf: 'pc' },
  seed: 1334,
  duration: 2.95,
  phases: phases(['loop', 2.95]),
  motion: { kind: 'none' },
  defaultElement: 'earth',
  elements: colors('earth'),
  emitters,
});
