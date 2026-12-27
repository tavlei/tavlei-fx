// A line of three ember cages carries a pulse between hot joints.
import { filament } from '../../../spec/src/filaments';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { phases, colors } from '../../../spec/src/layers';

const emitters: Emitter[] = [
  ...filament('#ec2110', '#ff8521', 24, 0.591, 1, (t, a, s) => [
    2 * t,
    s * 0.417 * Math.sin(1.5 * a),
    s * 0.452 * Math.sin(3 * a),
  ]),
];
export default defineEffect({
  id: 'beam/dragon_rib',
  style: 'realistic',
  taxonomy: { role: 'beam', attach: ['from_to'], lifecycle: 'one_shot', intensity: 'damage', perf: 'pc' },
  seed: 1498,
  duration: 2.284,
  phases: phases(['anticipation', 0.232], ['hold', 1.805], ['dissipation', 2.284]),
  motion: { kind: 'none' },
  defaultElement: 'lava',
  elements: colors('lava'),
  emitters,
});
