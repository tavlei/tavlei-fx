// A buckled traveling boot skips through a cloud of fine dust. Two air streaks break away when it is taken.
import { thread } from '../../../spec/src/channel';
import { puffs } from '../../../spec/src/habitat';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, sheet, fade, swell, paint, phases, colors } from '../../../spec/src/layers';
const period = 2.4,
  ink = '#fa984c',
  fire = '#ffea99';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('boot', period, ink, fire, { roll: 19, yaw: -29, pan: 21, lean: 8, bob: 0.199, pitch: 14 }),
  ...collect('cinders', ink, fire, 6, 0.561),
  ...puffs(
    'sole',
    [-0.239, -0.287, -0.053],
    0.059,
    period,
    0.841,
    [-0.846, 0.142, -0.11],
    [0.166, 0.361],
    swell('#f5c974', '#bb8e65'),
    paint(sprite('dust_kick'), 0, 1.429),
    { rate: 14, noise: 0.171, sheet },
  ),
  ...[-1, 1].flatMap((s, i) =>
    thread('ribbon_' + i, [0.248, 0.196 * s, 0], [-1.219, 0.46 * s, 0.111], 0.093, 0.51, light, {
      phase: 'proc',
      time: 0.13 * i,
      rise: 0.266,
    }),
  ),
];
export default defineEffect({
  id: 'pickup/swift_boot',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 2.4,
  phases: phases(['loop', 2.4], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'wind',
  elements: colors('wind'),
  emitters,
});
