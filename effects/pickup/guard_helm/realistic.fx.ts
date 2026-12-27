// A silver helm with a blue crest gathers frost. Flakes whirl from the cheek plates when it changes hands.
import { nib } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 3.6,
  ink = '#508cff',
  fire = '#bdffff';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('helmet', period, ink, fire, { pan: 31, roll: -5, yaw: -11, pitch: 9, scale: 1.149 }),
  ...collect('snow', ink, fire, 8, 0.59),
  ...puffs(
    'cold',
    [0.018, 0.977, 0.058],
    0.453,
    period,
    1.437,
    [-0.201, -0.776, -0.052],
    [0.063, 0.132],
    swell(fire, ink),
    paint(sprite('snow_flake_soft'), 2, 1.355),
    { rate: 13, noise: 0.134, turn: [-103, 201] },
  ),
  ...[-1, 1].flatMap((s, i) =>
    nib('eyes_' + i, [0.223 * s, 0.044, 0.571], 0.634, 0.481, light, { phase: 'proc', time: 0.146 * i }),
  ),
];
export default defineEffect({
  id: 'pickup/guard_helm',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.6,
  phases: phases(['loop', 3.6], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'ice',
  elements: colors('ice'),
  emitters,
});
