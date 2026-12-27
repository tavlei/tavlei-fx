// Six gold crescents orbit a deep indigo core. A blue point slips between them and the inner stars go out in sequence.
import { pulseTone } from '../../../spec/src/conditions';
import { curtain, foot, puffs } from '../../../spec/src/habitat';
import { sealFace, motePath } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { sprite, fade, swell, glow, phases, colors } from '../../../spec/src/layers';
const period = 4,
  ink = '#9978ff',
  fire = '#ffdf85';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('moons', period, ink, fire, { vertical: true, size: 3.327 }),

  ...curtain(
    'planet',
    [0, 0.231, 0.028],
    1.036,
    period,
    pulseTone('#1e2454', '#392969', 0.889, 0.997),
    'scribe_globe',
    { order: 1 },
  ),
  ...motePath(
    'comet',
    period,
    36,
    (a) => [1.261 * Math.cos(a), 0.217 + 1.261 * Math.sin(a), 0.117 * Math.cos(3 * a)],
    swell('#96faff', '#4469ff'),
    0.368,
    0.616,
  ),
  ...puffs(
    'stars',
    [0, 0.283, 0.081],
    0.604,
    period,
    1.137,
    [0.031, 0.207, 0],
    [0.067, 0.204],
    fade('#fff4be', '#7cb5ff'),
    glow(1.404, 2, sprite('sky_sparkle')),
    { rate: 17, count: 2, noise: 0.051 },
  ),
  ...foot('glow', period, 2.314, -0.869, '#564496'),
];
export default defineEffect({
  id: 'magic_circle/moon_phases',
  style: 'realistic',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 94,
  duration: 4,
  phases: phases(['loop', 4]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
