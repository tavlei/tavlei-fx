// A gold clasp keeps three volumes in the air. Loose pages fan out and fold away as the reward is taken.
import { foil } from '../../../spec/src/rewards';
import { puffs } from '../../../spec/src/habitat';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.6,
  ink = '#b867ff',
  fire = '#ffd29e';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('books', period, ink, fire, { pan: 15, spins: -1, roll: 5, scale: 1.176, yaw: 0 }),
  ...collect('stars', ink, fire, 5, 0.63),
  ...puffs(
    'pages',
    [-0.822, 0.027, 0.029],
    0.136,
    period,
    1.683,
    [0.631, 0.553, -0.136],
    [0.147, 0.336],
    swell(fire, ink),
    paint(sprite('leaf_torn'), 2, 1.242),
    { rate: 12, noise: 0.392, turn: [-157, 127] },
  ),
  ...foil('tips', 'proc', [0.161, 0.193, 0.262], 0.39, 0.259, 0.862, 13, light, 0.074),
  ...at(
    [0, 0.125, -0.437],
    part({
      id: 'backing',
      phase: 'loop',
      size: 1.633,
      lifetime: period,
      color: solid('#1b1c37', 0.644),
      render: paint(sprite('seal_enamel'), -2, 1.067),
    }),
  ),
];
export default defineEffect({
  id: 'pickup/scholar_stack',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.6,
  phases: phases(['loop', 3.6], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
