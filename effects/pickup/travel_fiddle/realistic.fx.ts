// A short fiddle rises above drifting flecks of rosin. Four fine glints sweep its strings as it changes hands.
import { nib } from '../../../spec/src/channel';
import { motePath } from '../../../spec/src/seals';
import { present, collect } from '../../../spec/src/keepsakes';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, solid, paint, phases, part, at, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#df6828',
  fire = '#ffeaa2';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...present('fiddle', period, ink, fire, { roll: -29, yaw: -7, pan: 24, scale: 1.188 }),
  ...collect('stars', ink, fire, 4, 0.292),
  ...motePath(
    'ribbon',
    period,
    32,
    (a, u) => [1.76 * u - 0.862, 0.327 * Math.sin(a * 2), 0.107],
    light,
    0.136,
    0.687,
    'spring_glint',
    0.359,
  ),
  ...Array.from({ length: 4 }, (_, i) =>
    nib('string_' + i, [-0.23 + 0.164 * i, -0.257 + 0.227 * i, 0.43], 0.565, 0.361, light, {
      phase: 'proc',
      time: 0.117 * i,
    }),
  ).flat(),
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
  id: 'pickup/travel_fiddle',
  style: 'realistic',
  taxonomy: { role: 'pickup', attach: ['point'], lifecycle: 'compound', intensity: 'idle', perf: 'pc' },
  seed: 98,
  duration: 3.2,
  phases: phases(['loop', 3.2], ['proc', 1.25]),
  motion: { kind: 'none' },
  defaultElement: 'sound',
  elements: colors('sound'),
  emitters,
});
