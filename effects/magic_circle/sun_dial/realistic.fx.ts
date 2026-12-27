// A golden wheel hangs upright. Copper rays flare behind its rim and sparks escape in short looping prominences.
import { thread, inks } from '../../../spec/src/channel';
import { rays } from '../../../spec/src/rewards';
import { pulseTone } from '../../../spec/src/conditions';
import { sealFace, motePath, corona } from '../../../spec/src/seals';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, swell, phases, ring, colors } from '../../../spec/src/layers';
const period = 3,
  ink = '#f25a11',
  fire = '#ffd231';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...sealFace('solstice', period, ink, fire, { vertical: true, size: 3.193, cycles: 2 }),

  ...rays('spokes', 'loop', [0, 0.192, -0.021], 18, 1.417, 0.046, 1.698, swell('#fff6c3', '#ff5a16')),
  ...corona('heart', [0, 0.214, 0.043], period, '#ff7514', '#ffffa5', 1.383),
  ...ring(12, (a, i) =>
    thread(
      'arc_' + i,
      [1.159 * Math.cos(a), 0.224 + 1.159 * Math.sin(a), 0],
      [1.201 * Math.cos(a + 0.81), 0.217 + 1.201 * Math.sin(a + 0.81), 0],
      0.071,
      0.498,
      light,
      { phase: 'loop', time: 0.247 * i, rise: 0.246, count: 4, spread: 0.063 },
    ),
  ),
  ...motePath(
    'disk',
    period,
    40,
    (a) => [0.848 * Math.cos(a), 0.222 + 0.848 * Math.sin(a), 0.011],
    light,
    0.234,
    0.634,
  ),
];
export default defineEffect({
  id: 'magic_circle/sun_dial',
  style: 'realistic',
  taxonomy: {
    role: 'magic_circle',
    attach: ['area', 'caster'],
    lifecycle: 'loop',
    intensity: 'defensive',
    perf: 'pc',
  },
  seed: 94,
  duration: 3,
  phases: phases(['loop', 3]),
  motion: { kind: 'none' },
  defaultElement: 'holy',
  elements: colors('holy', {
    fire: inks(emitters, {
      seal: pulseTone('#ec2415', '#ffa12e', 0.859, 1),
      tint: pulseTone('#fa4d13', '#ff3117', 0.149, 0.269),
      spokes: swell('#ffefa3', '#f84212'),
      arc: fade('#ff8e17', '#ef2522'),
      disk: fade('#ffd862', '#f34517'),
    }),
  }),
  emitters,
});
