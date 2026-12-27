// Poison burns a twisting green track with a finned outer ridge.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#28a615', '#bcee47', 28, 0.503, -1, (t, a, s) => [
    2 * t,
    0.472 * Math.sin(2 * a) + s * 0.136 * Math.cos(a * 4),
    0.271 * s * Math.sin(a * 2),
  ]),
];
export default defineEffect({
  id: 'beam/snake_arc',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1496,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'poison',
  elements: colors('poison'),
  emitters,
});
