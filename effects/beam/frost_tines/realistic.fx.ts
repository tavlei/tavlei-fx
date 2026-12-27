// A narrow frozen trunk grows a pair of sawtooth edges in opposite directions.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#1883ed', '#d5fffb', 25, 0.371, -1, (t, a, s) => [
    2 * t,
    s * (Math.round(t * 25) % 3 === 1 ? 0.451 : 0.122) * Math.sin(a / 2),
    s * 0.139 * Math.sin(3 * a),
  ]),
];
export default defineEffect({
  id: 'beam/frost_tines',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1514,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
