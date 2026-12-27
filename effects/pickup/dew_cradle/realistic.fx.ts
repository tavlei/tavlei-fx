// A clear drop hangs over six petals. A soft shower of smaller beads falls out as the bloom is gathered.
import { puffs } from '../../../spec/src/habitat';
import { corona } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#42b4f5',
  fire = '#c8fff6';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('leaf_cup', period, ink, fire, { spins: 1, pan: 0, lean: 16, roll: 1, bob: 0.139, scale: 1.31 }),
  ...collect('mist', ink, fire, 6, 0.173),
  ...corona('dewdrop', [-0.139, 0.327, 0.323], period, ink, fire, 0.556),
  ...puffs(
    'rain',
    [0, 0.91, -0.151],
    0.457,
    period,
    1.15,
    [0.015, -0.434, 0],
    [0.052, 0.155],
    swell(fire, ink),
    paint(sprite('lens_drop'), 2, 1.459),
    { rate: 13, gravity: 1.69 },
  ),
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
  id: 'pickup/dew_cradle',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
