// The walls of a glass corridor fold into the distance. Two pink glints escape along perpendicular seams.
import { motePath, corona } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 2.4,
  ink = '#d343f0',
  fire = '#ffbaec';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('fold', period, ink, fire, 1.207, 0.287),
  ...[-1, 1].flatMap((s, i) =>
    motePath(
      'shard_' + i,
      period,
      26,
      (a, u) => [s * (0.901 - 0.817 * u) * Math.cos(a), 0.287 + s * (1.018 - 0.917 * u) * Math.sin(a), 0.265],
      light,
      0.183,
      0.57,
      'sky_sparkle',
      0,
    ),
  ),
  ...corona('eye', [0, 0.287, 0.174], period, ink, fire, 0.579),
];
export default defineEffect({
  id: 'portal/prism_corridor',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.189,
  phases: phases(['loop', 2.4], ['outro', 3.189]),
  motion: { kind: 'none' },
  defaultElement: 'void',
  elements: colors('void'),
  emitters,
});
