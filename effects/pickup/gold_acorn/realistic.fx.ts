// An acorn turns slowly as green leaves fall. A burst of fresh foliage marks the pickup.
import { foil } from '../../../spec/src/rewards';
import { puffs } from '../../../spec/src/habitat';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#68b331',
  fire = '#e6ff89';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('acorn', period, ink, fire, { spins: -1, roll: -23, pan: 0, bob: 0.156, scale: 1.26 }),
  ...collect('leaves', ink, fire, 7, 0.243),
  ...puffs(
    'sprout',
    [0.337, 0.967, 0.114],
    0.341,
    period,
    1.526,
    [-0.461, -0.71, -0.041],
    [0.126, 0.216],
    swell('#dffb79', '#409d21'),
    paint(sprite('leaf_torn'), 3, 1.321),
    { noise: 0.287, turn: [-141, 136], rate: 11 },
  ),
  ...foil('fruit', 'proc', [0, 0.189, 0.237], 0.34, 0.178, 0.681, 12, light, 0.137),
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
  id: 'pickup/gold_acorn',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'nature',
  elements: colors('nature'),
  emitters,
});
