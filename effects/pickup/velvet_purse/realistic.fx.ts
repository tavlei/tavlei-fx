// A tied velvet purse tosses a loose fan of gold coins over its cord. Picking it up releases the rest.
import { figure } from '../../../spec/src/summoning';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, part, at, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#ec9337',
  fire = '#fff49e';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('purse', period, ink, fire, { pan: 21, roll: 8, lean: 6, scale: 1.137 }),
  ...collect('coins', ink, fire, 11, 0.375),
  ...[-1, 0, 1].flatMap((s, i) =>
    at(
      [0, 0.518, 0],
      part({
        id: 'loose_' + i,
        phase: 'loop',
        size: 0.159,
        lifetime: 1.16,
        rotation3d: [s * 24, 11, s * 53],
        velocity: [s * 0.35, 1.941, 0.065],
        gravity: 3.415,
        color: swell('#ffffff', '#ffe780'),
        render: figure('shot_coin', 2, 1.291),
      }),
      0.69 * i,
    ),
  ),
];
export default defineEffect({
  id: 'pickup/velvet_purse',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 2.8,
  phases: phases(['loop', 2.8], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
