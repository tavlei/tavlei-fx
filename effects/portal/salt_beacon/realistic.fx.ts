// A lighthouse casts over a dark crossing behind a compass. Warm tracer lights sweep the bezel.
import { motePath, corona } from '../../../spec/src/seals';
import { threshold } from '../../../spec/src/gateways';
import { defineEffect } from '../../../spec/src/dsl';
import type { Emitter } from '../../../spec/src/fxir';
import { fade, phases, colors } from '../../../spec/src/layers';
const period = 2.8,
  ink = '#ed825a',
  fire = '#ffe99a';
const light = fade(fire, ink);
const emitters: Emitter[] = [
  ...threshold('lighthouse', period, ink, fire, 1.17, 0.201),
  ...motePath(
    'needle',
    period,
    34,
    (a) => [0.993 * Math.cos(a), 0.203 + 0.993 * Math.sin(a), 0.234],
    light,
    0.217,
    0.49,
    'sky_sparkle',
    0,
  ),
  ...corona('flare', [-0.208, 0.44, 0.187], period, ink, fire, 0.491),
];
export default defineEffect({
  id: 'portal/salt_beacon',
  style: 'realistic',
  taxonomy: { role: 'portal', attach: ['point'], lifecycle: 'loop', intensity: 'idle', perf: 'pc' },
  seed: 95,
  duration: 3.589,
  phases: phases(['loop', 2.8], ['outro', 3.589]),
  motion: { kind: 'none' },
  defaultElement: 'water',
  elements: colors('water'),
  emitters,
});
