// An eclipsing moon crosses the rings of a purple giant. Two comets follow inclined orbital rails.
import { motePath } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 3.2,
  ink = '#8c57fb',
  fire = '#ffd8fd';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('orbits', period, ink, fire, 1.197, 0.236),
  ...[-1, 1].flatMap((s, i) =>
    motePath(
      'comet_' + i,
      period,
      34,
      (a) => [
        1.157 * Math.cos(a * s) - s * 0.321 * Math.sin(a * s),
        0.236 + s * 0.882 * Math.cos(a * s) + 0.412 * Math.sin(a * s),
        0.32 * Math.sin(a * s),
      ],
      light,
      0.209,
      0.601,
      'sky_sparkle',
      0,
    ),
  ),
];
export default defineEffect({
  id: 'portal/planetarium',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.989,
  phases: phases(['loop', 3.2], ['outro', 3.989]),
  motion: { kind: 'none' },
  defaultElement: 'arcane',
  elements: colors('arcane'),
  emitters,
});
